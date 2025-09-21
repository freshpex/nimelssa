# NIMELSSA Voting Platform

A modern, responsive web application for the Nigerian Medical Laboratory Science Students' Association (NIMELSSA) to run elections and award voting.

## Features

- 🗳️ Online voting system with secure payment integration (Interswitch)
- 📱 Fully responsive design that works on all devices
- 🎭 Beautiful animations and modern UI using Tailwind CSS
- 📊 Real-time results display
- 🔒 Admin panel for managing positions, candidates, and viewing statistics
- 💰 Support for multiple votes with payment per vote

## Technologies Used

- **Frontend:** React, TypeScript, Tailwind CSS, Framer Motion
- **Backend:** Supabase (Database, Authentication, Storage)
- **Payment:** Interswitch (integration placeholder)
- **Build Tool:** Vite

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/nimelssa-voting.git
   cd nimelssa-voting
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file in the root directory with your Supabase credentials:
   ```
   VITE_SUPABASE_URL=https://your-project-url.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

4. Set up the Supabase database schema:
   - Go to your Supabase project
   - Navigate to the SQL editor
   - Copy and paste the SQL from `src/lib/supabase-schema.sql`
   - Run the SQL to create all necessary tables and functions

5. Create an admin user:
   - Register a user using the Supabase Auth
   - In the Supabase dashboard, find the user in the Auth > Users section
   - Use the SQL editor to update the user's role to 'admin':
     ```sql
     UPDATE profiles 
     SET role = 'admin' 
     WHERE id = 'paste-the-user-id-here';
     ```

### Development

Run the development server:

```bash
npm run dev
```

Visit `http://localhost:5173` in your browser to see the application.

### Building for Production

Build the application for production:

```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
nimelssa-voting/
├── public/              # Static files
├── src/
│   ├── assets/          # Images and other assets
│   ├── components/      # Reusable UI components
│   │   ├── layout/      # Layout components
│   │   └── ui/          # UI components
│   ├── context/         # React context providers
│   ├── hooks/           # Custom React hooks
│   ├── lib/             # Utility libraries
│   └── pages/           # Application pages
├── .env.example         # Example environment variables
├── .env.local           # Local environment variables (git ignored)
└── ...                  # Configuration files
```

## Admin Panel

The admin panel is accessible at `/admin` and requires an admin account to access. From here you can:

- View voting statistics
- Manage positions and awards
- Add or edit candidates
- View transaction history
- Configure system settings like vote price

## License

[MIT](LICENSE)

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
