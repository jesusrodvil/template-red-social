const appConfig = {
  apiPrefix: '/api',
  bodyLimit: '100kb',
  session: {
    cookieName: 'sid',
    maxAgeDays: 30,
  },
  limits: {
    postText: 280,
    commentText: 280,
    groupName: 50,
    groupDescription: 280,
    userName: 50,
    userHandle: 30,
    passwordMin: 8,
  },
}

export default appConfig