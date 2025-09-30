# Frontend deployment to Azure Static Web Apps
echo "Deploying MERN Store Frontend to Azure Static Web Apps..."

# Set variables
$RESOURCE_GROUP = "mern-store-rg"
$STATIC_APP_NAME = "mern-store-frontend"
$LOCATION = "East US 2"

# Create Static Web App
az staticwebapp create --name $STATIC_APP_NAME --resource-group $RESOURCE_GROUP --location $LOCATION --source https://github.com/your-username/your-repo --branch main --app-location "./frontend" --output-location "build"

# Get deployment token
$DEPLOYMENT_TOKEN = az staticwebapp secrets list --name $STATIC_APP_NAME --resource-group $RESOURCE_GROUP --query "properties.apiKey" --output tsv

echo "Frontend deployment initiated!"
echo "Static Web App URL: https://$STATIC_APP_NAME.azurestaticapps.net"
echo "Add this deployment token to your GitHub secrets: $DEPLOYMENT_TOKEN"

# Instructions for GitHub setup
echo ""
echo "To complete the setup:"
echo "1. Add the deployment token to GitHub secrets as AZURE_STATIC_WEB_APPS_API_TOKEN"
echo "2. Update the backend URL in your environment variables"
echo "3. Push to main branch to trigger deployment"