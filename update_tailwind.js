const fs = require('fs');
const filePath = 'tailwind.config.ts';
let content = fs.readFileSync(filePath, 'utf-8');

const swalletColors = `
        sw: {
          bg: '#F7F8FC',
          section: '#F2F4F8',
          sidebar: '#FBFCFE',
          card: '#FFFFFF',
          surface: '#F1F2FF',
          primary: {
            DEFAULT: '#4F46E5',
            hover: '#4338CA',
            active: '#3730A3',
            light: '#EEF0FF'
          },
          blue: {
            DEFAULT: '#2563EB',
            light: '#EFF6FF'
          },
          violet: {
            DEFAULT: '#7C3AED',
            light: '#F5F3FF'
          },
          text: {
            primary: '#182230',
            secondary: '#64748B',
            muted: '#94A3B8'
          },
          border: {
            DEFAULT: '#E2E7F0',
            strong: '#D5DBE7'
          },
          success: {
            DEFAULT: '#16A34A',
            bg: '#F0FDF4',
            border: '#BBF7D0'
          },
          warning: {
            DEFAULT: '#D97706',
            bg: '#FFFBEB',
            border: '#FDE68A'
          },
          danger: {
            DEFAULT: '#DC2626',
            bg: '#FEF2F2',
            border: '#FECACA'
          }
        },`;

if (!content.includes('sw: {')) {
    content = content.replace('colors: {', 'colors: {' + swalletColors);
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log('Tailwind config updated.');
} else {
    console.log('Tailwind config already updated.');
}
