const text = (t) => $(`android=new UiSelector().text("${t}")`);

async function login(password) {
  await $('~Correo electrónico').setValue(process.env.TEST_EMAIL ?? 'demo@correo.cl');
  await $('~Contraseña').setValue(password);
  await text('Iniciar sesión').click();
}

describe('Inicio de sesión', () => {
  it('rechaza una contraseña incorrecta', async () => {
    await login('incorrecta999');
    await expect(text('Nueva tarea')).not.toBeDisplayed();
  });

  it('permite ingresar y ver la lista', async () => {
    await login(process.env.TEST_PASSWORD ?? '123456');
    await expect(text('Nueva tarea')).toBeDisplayed();
  });
});
