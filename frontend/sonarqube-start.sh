#!/bin/bash

echo "=========================================="
echo "🔍 INICIANDO SONARQUBE - PROYECTO FS3"
echo "=========================================="
echo ""

# Verificar Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Error: Docker no está instalado"
    exit 1
fi

# Verificar Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Error: docker-compose no está instalado"
    exit 1
fi

echo "🚀 Iniciando SonarQube con PostgreSQL..."
docker-compose -f docker-compose.sonarqube.yml up -d

if [ $? -ne 0 ]; then
    echo "❌ Error al iniciar SonarQube"
    exit 1
fi

echo ""
echo "=========================================="
echo "⏳ Esperando a que SonarQube esté listo (puede tardar 2-3 minutos)..."
echo "=========================================="
echo ""

for i in {1..60}; do
    STATUS=$(curl -s http://localhost:9000/api/system/status | grep -o '"status":"[^"]*"' | cut -d':' -f2 | tr -d '"')
    if [ "$STATUS" == "UP" ]; then
        echo ""
        echo "✅ SonarQube está listo!"
        break
    fi
    echo -n "."
    sleep 5
done

echo ""
echo "=========================================="
echo "🌐 SonarQube disponible en:"
echo "👉 http://localhost:9000"
echo ""
echo "🔐 Credenciales iniciales:"
echo "   Usuario: admin"
echo "   Contraseña: DuocCalidad2025#"
echo "   (se pedirá cambio en el primer login)"
echo ""
echo "📊 Para analizar ESTE proyecto (Angular FS3):"
echo ""
echo "   1️⃣ Ejecutar tests con coverage:"
echo "      ng test --code-coverage --watch=false"
echo ""
echo "   2️⃣ Ejecutar SonarQube:"
echo "      npx sonar-scanner"
echo ""
echo "📁 Usa el archivo:"
echo "   sonar-project.properties"
echo ""
echo "🛑 Para detener SonarQube:"
echo "   docker-compose -f docker-compose.sonarqube.yml down"
echo "=========================================="
