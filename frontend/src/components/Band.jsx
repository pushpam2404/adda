import Box from '@mui/material/Box';
import { pageWidth } from '../theme.js';

// One full-width row of the page: a narrow left column for who, a wide right one for what.
export default function Band({ aside, children, sx, ...props }) {
  return (
    <Box
      sx={{
        borderBottom: '1px solid',
        borderColor: 'color-mix(in srgb, currentColor 22%, transparent)',
        ...sx,
      }}
      {...props}
    >
      <Box
        sx={{
          ...pageWidth,
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: '216px minmax(0, 1fr)' },
          columnGap: 3,
          rowGap: 1,
          py: { xs: 2.5, md: 4 },
        }}
      >
        <Box sx={{ minWidth: 0 }}>{aside}</Box>
        <Box sx={{ minWidth: 0 }}>{children}</Box>
      </Box>
    </Box>
  );
}
