import type { Plugin } from 'vite';

export function tablerIconsPlugin(): Plugin {
  return {
    name: 'tabler-icons-direct',
    enforce: 'pre',
    transform(code: string, id: string) {
      if (!id.includes('node_modules') && code.includes('@tabler/icons-react')) {
        return code.replace(
          /import\s+\{([^}]+)\}\s+from\s+['"]@tabler\/icons-react['"];?/g,
          (_match: string, imports: string) => {
            const parts = imports.split(',').map((s) => s.trim()).filter(Boolean);
            return parts
              .map((part) => {
                const [name, alias] = part.split(/\s+as\s+/).map((s) => s.trim());
                const localName = alias || name;
                if (
                  name.startsWith('type ') ||
                  name === 'IconProps' ||
                  name === 'TablerIconsProps' ||
                  name === 'Icon'
                ) {
                  return '';
                }
                return `import ${localName} from '@tabler/icons-react/dist/esm/icons/${name}.mjs';`;
              })
              .filter(Boolean)
              .join('\n');
          }
        );
      }
    },
  };
}
