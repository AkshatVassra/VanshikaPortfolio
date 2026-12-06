const fs = require('fs');
const path = require('path');

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');
  let changed = false;

  if (content.includes('import Link from "next/link"') || content.includes('import Link from \'next/link\')')) {
    content = content.replace(/import Link from ["']next\/link["'];?/g, 'import { Link } from "react-router-dom";');
    // We already fixed Navbar and Footer manually which had mixed <a> and <Link>.
    // For others, replacing href with to in Link is tricky with regex, but we'll try a generic approach
    // or just run `sed` equivalent. Actually let's just do it.
    // Replace <Link href="..."> with <Link to="...">
    content = content.replace(/<Link([^>]*)href=({[^}]*}|"[^"]*")/g, '<Link$1to=$2');
    changed = true;
  }
  
  if (content.includes('import Image from "next/image"') || content.includes('import Image from \'next/image\'')) {
    content = content.replace(/import Image from ["']next\/image["'];?\n?/g, '');
    content = content.replace(/<Image/g, '<img');
    // Image tag in Next is self-closing usually <Image ... />
    // Remove next-specific props
    content = content.replace(/\sfill(?=[\s>])/g, '');
    content = content.replace(/\spriority(?=[\s>])/g, '');
    content = content.replace(/\squality=\{[^\}]+\}/g, '');
    content = content.replace(/\ssizes="[^"]*"/g, '');
    content = content.replace(/\splaceholder="[^"]*"/g, '');
    content = content.replace(/\sblurDataURL="[^"]*"/g, '');
    changed = true;
  }

  // Next Navigation -> React Router
  if (content.includes('next/navigation')) {
    content = content.replace(/import {([^}]*)} from ["']next\/navigation["'];?/g, (match, imports) => {
      let routerImports = [];
      if (imports.includes('useRouter')) routerImports.push('useNavigate');
      if (imports.includes('usePathname')) routerImports.push('useLocation');
      if (imports.includes('useSearchParams')) routerImports.push('useSearchParams');
      if (routerImports.length > 0) {
        return `import { ${routerImports.join(', ')} } from 'react-router-dom';`;
      }
      return '';
    });
    
    // Replace hook usage
    content = content.replace(/const (\w+) = useRouter\(\);/g, 'const $1 = useNavigate();');
    content = content.replace(/const (\w+) = usePathname\(\);/g, 'const $1 = useLocation().pathname;');
    content = content.replace(/\.push\(/g, '('); // router.push('/path') -> navigate('/path')
    
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`Updated ${filePath}`);
  }
}

function traverseDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      traverseDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      replaceInFile(fullPath);
    }
  }
}

traverseDir(path.join(__dirname, 'src/components'));
traverseDir(path.join(__dirname, 'src/pages'));
