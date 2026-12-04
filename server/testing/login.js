export async function login(http, account) {
  const { body } = await http.post('/api/auth/login').send({
    email: account + '@clubflow.test', password: account + '-demo',
  }).expect(200);
  return 'Bearer ' + body.token;
}
