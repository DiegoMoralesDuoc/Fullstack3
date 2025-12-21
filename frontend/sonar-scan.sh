#!/bin/bash

echo "=========================================="
echo "🔍 EJECUTANDO ANÁLISIS SONARQUBE (ANGULAR)"
echo "=========================================="
echo ""

# Verificar node
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado"
    exit 1
fi

# Verificar npx
if ! command -v npx &> /dev/null; then
    echo "❌ npx no está disponible"
    exit 1
fi

# Verificar coverage
if [ ! -f coverage/lcov.info ] && [ ! -f coverage/frontend/lcov.info ]; then
    echo "❌ No se encontró archivo lcov.info"
    echo "👉 Ejecuta primero: ng test --code-coverage --watch=false"
    exit 1
fi

echo "🚀 Ejecutando SonarScanner..."
npx sonar-scanner

if [ $? -eq 0 ]; then
    echo ""
    echo "=========================================="
    echo "✅ ANÁLISIS COMPLETADO CORRECTAMENTE"
    echo "=========================================="
    echo ""
    echo "📊 Ver resultados en:"
    echo "👉 http://localhost:9000/dashboard?id=FS3"
    echo ""
else
    echo ""
    echo "❌ Error en el análisis SonarQube"
    echo ""
fi
