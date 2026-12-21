#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const projectRoot = process.cwd();

function walkDir(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist') continue;
      walkDir(full, files);
    } else if (/\.(jsx|js)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

const srcDir = path.join(projectRoot, 'src');
if (!fs.existsSync(srcDir)) {
  console.error('src/ não existe. Rode a partir de frontend/');
  process.exit(1);
}

const filesToFix = walkDir(srcDir);
const MOJIBAKE_PATTERNS = [/Ã§/g, /Ã£/g, /Ã©/g, /Ã¡/g, /Ã³/g, /Ãº/g, /Ã­/g, /Ãµ/g, /Ã¢/g, /Ãª/g, /Ã´/g, /Ã‡/g, /Ãƒ/g, /â€œ/g, /â€/g, /â€™/g, /â„¹/g, /âœ“/g, /ðŸ/g];

function hasMojibake(content) {
  return MOJIBAKE_PATTERNS.some(p => { p.lastIndex = 0; return p.test(content); });
}

let bomCount = 0, mojibakeCount = 0;

filesToFix.forEach(fullPath => {
  try {
    console.log(`Processando: ${path.relative(projectRoot, fullPath)}`);
    const buffer = fs.readFileSync(fullPath);
    let content = '';
    let fixed = false;
    let tipo = '';

    if (buffer[0] === 0xFF && buffer[1] === 0xFE) {
      console.log('  SKIP (UTF-16 LE)');
      return;
    } else if (buffer[0] === 0xFE && buffer[1] === 0xFF) {
      console.log('  SKIP (UTF-16 BE)');
      return;
    } else if (buffer[0] === 0xEF && buffer[1] === 0xBB && buffer[2] === 0xBF) {
      content = buffer.toString('utf8');
    } else {
      content = buffer.toString('utf8');
    }

    if (content.charCodeAt(0) === 0xFEFF) {
      content = content.slice(1);
      fixed = true;
      tipo = 'BOM';
      bomCount++;
    }

    if (content.includes('\uFFFD')) {
        const decoded = Buffer.from(content, 'latin1').toString('utf8');
        if (!decoded.includes('\uFFFD')) { 
            content = decoded; 
            fixed = true; 
            tipo = 'Latin1';
            mojibakeCount++; 
        }
    } else if (hasMojibake(content)) {
        const decoded = Buffer.from(content, 'latin1').toString('utf8');
        if (!decoded.includes('\uFFFD') && decoded !== content && !hasMojibake(decoded)) {
            content = decoded; 
            fixed = true; 
            tipo = 'Mojibake';
            mojibakeCount++;
        }
    }

    if (fixed) {
      fs.writeFileSync(fullPath, content, 'utf8');
      console.log(`  CORRIGIDO (${tipo})`);
    } else {
      console.log('  OK');
    }

  } catch (err) {
    console.error(`  ✗ ERRO: ${err.message}`);
  }
});

console.log(`\nProcessamento completo: ${bomCount} BOM, ${mojibakeCount} Mojibake corrigidos.`);
