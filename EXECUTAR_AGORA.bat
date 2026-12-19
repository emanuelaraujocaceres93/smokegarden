@echo off
cd /d "C:\Users\Emanuel\OneDrive\Área de Trabalho\smoke-garden"
git add -A
git commit -m "Fix: add useState import and fix newCategoriaRef error"
git push origin main
echo ========================================
echo COMMIT E PUSH CONCLUÍDOS!
echo ========================================
pause