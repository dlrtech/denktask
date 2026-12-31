import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { App } from './App';
import { demoApi } from './services/demoApi';

beforeEach(() => localStorage.clear());
afterEach(cleanup);

/** Aynı tarayıcıda açık bir sekme: ortak localStorage ve oturum kanalı, ayrı arayüz. */
async function openHouseholdTab() {
  const tab = within(render(<App />, { container: document.body.appendChild(document.createElement('div')) }).container);
  fireEvent.click(within(tab.getByRole('navigation')).getByText('Hane'));
  await tab.findByText('Hane oluştur');
  return tab;
}

type Tab = Awaited<ReturnType<typeof openHouseholdTab>>;

function submit(tab: Tab, label: string, value: string, button: string) {
  fireEvent.change(tab.getByLabelText(label), { target: { value } });
  fireEvent.click(tab.getByRole('button', { name: button }));
}

it('başka sekmede hesap değişince eski kullanıcıyı göstermeyi bırakır', async () => {
  await demoApi.login({ email: 'ada@universite.edu.tr', password: '' });
  const first = await openHouseholdTab();
  const second = await openHouseholdTab();
  first.getByText('Ada (sen)');

  fireEvent.click(second.getByText('Çıkış'));
  await first.findByText('Önce giriş yap');
  expect(first.queryByLabelText('Hane adı')).toBeNull();

  fireEvent.change(await second.findByLabelText('E-posta'), { target: { value: 'can@universite.edu.tr' } });
  fireEvent.change(second.getByLabelText('Şifre'), { target: { value: 'parola123' } });
  fireEvent.submit(second.getByLabelText('Şifre').closest('form')!);
  await first.findByText('Can (sen)');

  submit(first, 'Hane adı', 'Yeni Ev', 'Hane Oluştur');
  await first.findByRole('heading', { name: 'Yeni Ev' });
  first.getByText('Can (sen)');
  expect(first.queryByText('Ada (sen)')).toBeNull();
});

it('üye olunan haneye geçince dönem başlatma düğmesini kapatır', async () => {
  await demoApi.register({ name: 'Ela', email: 'ela@example.com', password: '' });
  await demoApi.createHousehold('Ela Evi');
  await demoApi.joinHousehold('DENK26');
  const tab = await openHouseholdTab();
  const startButton = () => tab.getByRole<HTMLButtonElement>('button', { name: 'Yeni Dönemi Başlat' });
  const select = (name: string) => {
    const option = tab.getByRole<HTMLOptionElement>('option', { name });
    fireEvent.change(tab.getByLabelText('Aktif hane'), { target: { value: option.value } });
  };

  select('Ela Evi');
  await waitFor(() => expect(startButton().disabled).toBe(false));
  select('Moda Evi');
  await waitFor(() => expect(startButton().disabled).toBe(true));
});
