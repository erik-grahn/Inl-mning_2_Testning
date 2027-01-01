// @vitest-environment jsdom

import { vi, it, expect } from 'vitest';

it('should confirm failed login to user', async () => {
  document.body.innerHTML = `
        <form id='login-form'>
            <input id='login-username' type='text'/>
            <input id='login-password' type='password'/>
            
                    
            <p id='login-message'></p>
            <button type='submit'>Login</button>
        </form>
    `;

  const username = 'erik';
  const password = 'wrong-password';

  document.getElementById('login-username').value = username;
  document.getElementById('login-password').value = password;

  const response = new Response(null, { status: 401 });

  const fetchMock = vi.fn();
  fetchMock.mockResolvedValueOnce(response);

  vi.stubGlobal('API_URL', 'http://localhost:3000/api');
  vi.stubGlobal('getCurrentUser', vi.fn().mockResolvedValue(null));
  vi.stubGlobal('fetch', fetchMock);

  await import('../public/js/login.js');

  expect(API_URL).toBe('http://localhost:3000/api');
  expect(getCurrentUser).toHaveBeenCalledOnce();
  expect(fetch).toBe(fetchMock);

  document.querySelector('#login-form button[type="submit"]').click();

  expect(fetchMock).toHaveBeenCalledOnce();
  //   expect(response.status).toBe(401);
  expect(fetchMock).toHaveBeenCalledWith(
    'http://localhost:3000/api/auth/login',
    expect.objectContaining({ method: 'POST' })
  );
  console.log(response);

  const message = document.getElementById('login-message');

  await vi.waitFor(() => {
    expect(message.textContent).toContain('Login failed');
  });
});
