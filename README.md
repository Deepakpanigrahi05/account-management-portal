# Account Management Portal (React)

The **Account & Admin portal** for `central-auth-service`. It is one of the apps that use the
**central login** (single sign-on): it has no login or sign-up screens of its own.

- **My profile**: name, email, role, sign-in methods, how you signed in this time
- **Users** (admins only): list and remove users
- **Sign out**: signs you out of the central login, so of every app

## Run

The backend (central login) must be running on http://localhost:8081.

```bash
cd account-management-portal
npm install
npm run dev
```

Open **http://127.0.0.1:5173**, not `localhost`: OAuth callback addresses must use `127.0.0.1`,
and the app is registered with `http://127.0.0.1:5173/callback`.

`.env` (next to `package.json`):

```
VITE_AUTH_SERVER=http://localhost:8081
VITE_CLIENT_ID=account-portal
```

## How sign-in works

```
Open the portal → no token → browser goes to the central login
   http://localhost:8081/oauth2/authorize?client_id=account-portal&redirect_uri=http://127.0.0.1:5173/callback&code_challenge=…
Sign in there (email + password or Google; or nothing, if already signed in for another app)
   → back to http://127.0.0.1:5173/callback?code=…
The app swaps the code for tokens at /oauth2/token (with the PKCE verifier) → calls /api/** with the access token
```

| File | What it does |
|------|--------------|
| `src/oidc.js` | Start sign-in (PKCE), finish it on `/callback`, sign out everywhere. No library needed. |
| `src/api.js` | Keeps the tokens (sessionStorage, until they expire after 30 minutes) and calls the APIs with `Authorization: Bearer …`. |
| `src/AuthContext.jsx` | Not signed in → central login. Loads the user from `/api/users/me`. |
| `src/pages/CallbackPage.jsx` | Finishes the sign-in and returns to the page the user wanted. |

When the token expires (or the backend restarts), the next API call simply goes through the central
login again. Because the user is still signed in there, this is a quick redirect without a password.

## Structure

```
account-management-portal
├── .env.example              # copy to .env
├── vite.config.js            # dev server on 127.0.0.1:5173 + /api proxy to the backend
└── src
    ├── main.jsx
    ├── App.jsx               # routes: /callback, /profile, /users
    ├── oidc.js               # central login (Authorization Code + PKCE)
    ├── api.js                # tokens + backend API calls
    ├── AuthContext.jsx       # current user, sign out
    ├── index.css
    ├── components
    │   ├── Navbar.jsx
    │   ├── ProtectedRoute.jsx    # admin-only pages
    │   ├── RoleBadge.jsx         # ADMIN / USER badge
    │   ├── PasswordForm.jsx      # set / change my password
    │   └── ProviderBadges.jsx    # Email / Google badges
    └── pages
        ├── CallbackPage.jsx
        ├── ProfilePage.jsx
        └── UsersPage.jsx         # admin: invite, make / remove admin, remove users
```

## Profile page: set or change your password

Signed up with Google? **Set a password** on the Profile page, then you can also sign in with your email and that
password on the central login (same account, same roles). Already have a password? **Change password** asks for the
current one. API: `PUT /api/users/me/password` (`src/components/PasswordForm.jsx`).

## Users page (admins)

| Action | API | Rules (checked by the backend) |
|--------|-----|--------------------------------|
| **Invite user** | `POST /api/users/invitations` | The invited email can sign up (password or Google) as USER. Shows as *Invited* until then. |
| **Make admin / Remove admin** | `PUT /api/users/{id}/roles` | Not on yourself; never the last admin; USER is always kept |
| **Remove** / **Cancel invite** | `DELETE /api/users/{id}` | Not yourself |

Role changes show up in the user's next token (next sign-in, or within 30 minutes). Errors from the backend
(e.g. "The last admin cannot lose the admin role") are shown above the table.

## Use this as a template for another app

1. Register the app in `central-auth-service/src/main/resources/application.yml`
   (`spring.security.oauth2.authorizationserver.client.<your-app>`), with its own `client-id` and
   `redirect-uris: http://127.0.0.1:<port>/callback`.
2. Copy `src/oidc.js`, `src/api.js`, `src/AuthContext.jsx` and `src/pages/CallbackPage.jsx`.
3. Set `VITE_CLIENT_ID` to the new `client-id`.

The user signs in once and is let into every registered app.
