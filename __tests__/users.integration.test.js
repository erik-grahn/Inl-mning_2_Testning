// @vitest-environment jsdom

import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
  vi.resetModules();
});

it('should keep user when deleteUser is cancelled', async () => {
  document.body.innerHTML = `
    <table>
        <tbody id="users-table-body"></tbody>
    </table>
    `;

  const user = {
    id: 1,
    username: 'Erik',
    is_admin: false,
    created_at: '2026-01-01',
  };

  const response = {
    ok: true,
    json: async () => [user],
  };

  const fetchMock = vi.fn();
  fetchMock.mockResolvedValueOnce(response);

  const confirmMock = vi.fn(() => false);

  vi.stubGlobal('API_URL', 'http://localhost:3000/api');
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('confirm', confirmMock);

  expect(API_URL).toBe('http://localhost:3000/api');
  expect(fetch).toBe(fetchMock);
  expect(confirm).toBe(confirmMock);

  await import('../public/js/users.js');

  const tbody = document.getElementById('users-table-body');

  await vi.waitFor(() => {
    expect(tbody.textContent).toContain('Erik');
  });

  const deleteBtn = document.querySelector('.delete-user-btn');
  deleteBtn.click();

  expect(confirmMock).toHaveBeenCalledOnce();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(tbody.textContent).toContain('Erik');
});

it('should delete user on click', async () => {
  document.body.innerHTML = `
    <table>
        <tbody id="users-table-body"></tbody>
    </table>
    `;

  const users = [
    {
      id: 1,
      username: 'Erik',
      is_admin: false,
      created_at: '2026-01-01',
    },
    {
      id: 2,
      username: 'Ebba',
      is_admin: false,
      created_at: '2026-01-02',
    },
  ];

  const response = {
    ok: true,
    json: async () => users,
  };

  const fetchMock = vi.fn();
  fetchMock.mockResolvedValueOnce(response);

  fetchMock.mockResolvedValueOnce({ ok: true });

  fetchMock.mockResolvedValueOnce({
    ok: true,
    json: async () => [users[1]],
  });

  const confirmMock = vi.fn(() => true);

  vi.stubGlobal('API_URL', 'http://localhost:3000/api');
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('confirm', confirmMock);

  expect(API_URL).toBe('http://localhost:3000/api');
  expect(fetch).toBe(fetchMock);
  expect(confirm).toBe(confirmMock);

  await import('../public/js/users.js');

  const tbody = document.getElementById('users-table-body');

  await vi.waitFor(() => {
    users.forEach(user => {
      expect(tbody.textContent).toContain(user.username);
    });
  });

  const deleteBtn = document.querySelector('.delete-user-btn');
  deleteBtn.click();

  await vi.waitFor(() => {
    expect(tbody.textContent).not.toContain('Erik');
    expect(tbody.textContent).toContain('Ebba');
  });

  console.log(fetchMock.mock.calls);
  expect(fetchMock).toHaveBeenCalledTimes(3);
  expect(confirmMock).toHaveBeenCalledOnce();
});
