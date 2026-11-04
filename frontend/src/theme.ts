import { createTheme, Button, Card } from '@mantine/core';

export const theme = createTheme({
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  primaryColor: 'dark',
  defaultRadius: 'md',
  components: {
    Button: Button.extend({
      defaultProps: {
        radius: 'xl',
      },
    }),
    Card: Card.extend({
      defaultProps: {
        radius: 'lg',
        withBorder: true,
      },
    }),
  },
});

