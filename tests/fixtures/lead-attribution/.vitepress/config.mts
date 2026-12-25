import { defineConfig } from 'vitepress';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  title: 'Inquiry attribution fixture',
  cleanUrls: true,
  vite: {
    resolve: {
      alias: {
        '/spinner-solid.svg': fileURLToPath(
          new URL('../../../../public/spinner-solid.svg', import.meta.url),
        ),
      },
    },
    plugins: [
      {
        name: 'lead-fixture-decorative-image',
        enforce: 'pre',
        resolveId(source, importer) {
          if (
            source === './VPImage.vue' &&
            importer?.split('?')[0].endsWith('/ModalDialog.vue')
          )
            return '\0lead-fixture-image';
        },
        load(id) {
          // Only the decorative close image is stubbed. Both forms, the dialog,
          // VitePress route metadata and actual source capture run unchanged.
          if (id === '\0lead-fixture-image')
            return 'export default { render() { return null } }';
        },
      },
    ],
  },
});
