import bcrypt from 'bcryptjs'

const DEMO_PASSWORD = 'demo1234'

const users = [
  { key: 'admin', email: 'admin@example.com', name: 'Administrador', role: 'admin' },
  { key: 'lucia', email: 'lucia@example.com', name: 'Lucía', role: 'user', handle: 'lucia', code: '123' },
  { key: 'pablo', email: 'pablo@example.com', name: 'Pablo', role: 'user', handle: 'pablo', code: '042' },
  { key: 'marta', email: 'marta@example.com', name: 'Marta', role: 'user', handle: 'marta', code: '777' },
]

const groups = [
  {
    key: 'g1',
    name: 'Amigos del cole',
    description: 'Cenas, quedadas y fotos de toda la vida.',
    image: null,
    owner: 'admin',
    members: ['admin', 'lucia', 'pablo'],
  },
  {
    key: 'g2',
    name: 'Equipo de pádel',
    description: 'Partidos de los jueves y la liga del barrio.',
    image: '/mock/foto-1.svg',
    owner: 'pablo',
    members: ['admin', 'pablo'],
  },
  {
    key: 'g3',
    name: 'Viaje a Lisboa',
    description: 'Organización del viaje de primavera.',
    image: null,
    owner: 'lucia',
    members: ['lucia', 'pablo'],
  },
]

const posts = [
  {
    key: 'p1',
    groups: ['g1'],
    author: 'lucia',
    createdAt: '2026-11-15T19:20:00+01:00',
    text: '¿Quedamos el sábado para cenar?',
    image: null,
    likedBy: ['lucia', 'pablo'],
  },
  {
    key: 'p2',
    groups: ['g2'],
    author: 'pablo',
    createdAt: '2026-11-16T10:05:00+01:00',
    text: 'Foto del partido de ayer. ¡Revancha la semana que viene!',
    image: '/mock/foto-1.svg',
    likedBy: ['admin', 'pablo'],
  },
  {
    key: 'p3',
    groups: ['g3'],
    author: 'lucia',
    createdAt: '2026-11-16T12:00:00+01:00',
    text: '¿Quién mira vuelos para abril?',
    image: null,
    likedBy: [],
  },
]

const comments = [
  { post: 'p1', author: 'pablo', createdAt: '2026-11-15T19:30:00+01:00', text: '¡Yo me apunto!' },
  { post: 'p1', author: 'admin', createdAt: '2026-11-15T20:02:00+01:00', text: 'Reservo yo.' },
  { post: 'p2', author: 'lucia', createdAt: '2026-11-16T10:40:00+01:00', text: 'Qué paliza 😂' },
]

const notifications = [
  {
    type: 'invitation',
    recipient: 'admin',
    senderType: 'group',
    sender: 'g3',
    text: 'Lucía te ha invitado a unirte al grupo.',
    createdAt: '2026-11-17T09:30:00+01:00',
    read: false,
    status: 'pending',
    targetGroup: 'g3',
  },
  {
    type: 'post',
    recipient: 'admin',
    senderType: 'user',
    sender: 'pablo',
    text: 'Ha publicado en Equipo de pádel.',
    createdAt: '2026-11-16T10:05:00+01:00',
    read: false,
    targetGroup: 'g2',
    targetPost: 'p2',
  },
  {
    type: 'member',
    recipient: 'admin',
    senderType: 'group',
    sender: 'g2',
    text: 'Te han añadido al grupo.',
    createdAt: '2026-11-15T21:00:00+01:00',
    read: false,
    targetGroup: 'g2',
  },
  {
    type: 'post',
    recipient: 'admin',
    senderType: 'user',
    sender: 'lucia',
    text: 'Ha publicado en Amigos del cole.',
    createdAt: '2026-11-15T19:20:00+01:00',
    read: true,
    targetGroup: 'g1',
    targetPost: 'p1',
  },
]

async function insert(client, table, row) {
  const columns = Object.keys(row)
  const placeholders = columns.map((_, index) => `$${index + 1}`)
  const { rows } = await client.query(
    `insert into ${table} (${columns.join(', ')}) values (${placeholders.join(', ')}) returning *`,
    Object.values(row),
  )
  return rows[0]
}

export async function seed(client) {
  const ids = {}
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10)

  for (const { key, ...user } of users) {
    ids[key] = (await insert(client, 'users', { ...user, password_hash: passwordHash })).id
  }

  for (const { key, owner, members, ...group } of groups) {
    ids[key] = (await insert(client, 'groups', { ...group, owner_id: ids[owner] })).id
    for (const member of members) {
      await insert(client, 'group_members', { group_id: ids[key], user_id: ids[member] })
    }
  }

  for (const { key, groups: postGroups, author, createdAt, likedBy, ...post } of posts) {
    ids[key] = (await insert(client, 'posts', { ...post, author_id: ids[author], created_at: createdAt })).id
    for (const group of postGroups) {
      await insert(client, 'post_groups', { post_id: ids[key], group_id: ids[group] })
    }
    for (const user of likedBy) {
      await insert(client, 'post_likes', { post_id: ids[key], user_id: ids[user] })
    }
  }

  for (const { post, author, createdAt, text } of comments) {
    await insert(client, 'comments', {
      post_id: ids[post],
      author_id: ids[author],
      text,
      created_at: createdAt,
    })
  }

  for (const notification of notifications) {
    const isUser = notification.senderType === 'user'
    await insert(client, 'notifications', {
      recipient_id: ids[notification.recipient],
      type: notification.type,
      sender_type: notification.senderType,
      sender_user_id: isUser ? ids[notification.sender] : null,
      sender_group_id: isUser ? null : ids[notification.sender],
      text: notification.text,
      read: notification.read,
      status: notification.status ?? null,
      target_group_id: ids[notification.targetGroup] ?? null,
      target_post_id: ids[notification.targetPost] ?? null,
      created_at: notification.createdAt,
    })
  }
}