import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      // `__BUILD_VERSION__` is defined by the build (`build/version.js`): the
      // version number the published bundle carries to the sidebar's footer.
      globals: { ...globals.browser, __BUILD_VERSION__: "readonly" },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // Provider files intentionally export their hook and shared helpers
      // next to the component (ToastBox/useToast, Confirm/useConfirm, ...).
      "react-refresh/only-export-components": [
        "error",
        {
          allowConstantExport: true,
          allowExportNames: [
            "VARIANTS",
            "resolveVariant",
            "formatCellValue",
            "useToast",
            "useConfirm",
            "useUI",
            "useAppNotice",
            "useUnsavedChanges",
            "useApp",
            "useNotifications",
            "useLogin",
            "useExample",
            "formatBytes",
            "toISODate",
            "fromISODate",
          ],
        },
      ],
    },
  },
])
