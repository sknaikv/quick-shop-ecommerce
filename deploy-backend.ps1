# Azure deployment scripts

# Backend deployment script
echo "Deploying MERN Store Backend to Azure App Service..."

# Set variables
$RESOURCE_GROUP = "mern-store-rg"
$APP_NAME = "mern-store-backend"
$LOCATION = "East US"
$SKU = "F1"  # Free tier

# Create resource group
az group create --name $RESOURCE_GROUP --location $LOCATION

# Create App Service plan
az appservice plan create --name "$APP_NAME-plan" --resource-group $RESOURCE_GROUP --sku $SKU --is-linux

# Create web app
az webapp create --resource-group $RESOURCE_GROUP --plan "$APP_NAME-plan" --name $APP_NAME --runtime "NODE|18-lts" --deployment-local-git

# Configure app settings
az webapp config appsettings set --resource-group $RESOURCE_GROUP --name $APP_NAME --settings `
  NODE_ENV=production `
  PORT=8080 `
  MONGODB_URI="your-mongodb-connection-string" `
  JWT_SECRET="your-jwt-secret-key" `
  ALLOWED_ORIGINS="https://your-frontend-app.azurestaticapps.net"

# Enable CORS
az webapp cors add --resource-group $RESOURCE_GROUP --name $APP_NAME --allowed-origins "https://your-frontend-app.azurestaticapps.net"

# Deploy code (if using local git)
# git remote add azure https://$APP_NAME.scm.azurewebsites.net:443/$APP_NAME.git
# git push azure main

echo "Backend deployment completed!"
echo "Backend URL: https://$APP_NAME.azurewebsites.net"