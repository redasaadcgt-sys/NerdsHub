# NerdsHub

An idea born from wanting to create a separate environment specifically for tech people, from developers to IT and other technical professionals, where they can share helpful videos, comment on useful fixes, exchange ideas, and share courses related to the field.

It was a brutal experience trying to replicate even a fraction of what giant tech platforms like YouTube do behind the scenes. Each small feature could potentially take a few lines of code, seven new files, and a dozen modified files. But I am thankful that I went down this road and learned all the nitty-gritty details along the way.

It's not perfect by any means, but I personally think it's heading in the right direction.

Everything is open source and free to use. Check the **LICENSE** file in the root directory.

If you wish to test it and use the same stack I did, you'll find a step-by-step tutorial below.

## Tools

**Database:**
- PostgreSQL

**Frontend:** Check `package.json` for more information.
- React with TypeScript
- React Router DOM
- Axios
- Tailwind CSS
- React Three Fiber (Three.js)

**Backend:** Check the `.csproj` file for more information (right-click `NerdsHubAPI` → Edit Project File).
- ASP.NET Core Web API
- JWT Bearer Authentication
- Entity Framework Core
- Swagger

## Placeholders

- React URL (`Program.cs` - `appsettings.json`)
- ASP.NET URL (`src/config/config.ts` - `appsettings.json`)

## Setting Up the Project for Testing

### Frontend

```bash
npm install
```

### Backend

```bash
dotnet restore
```
### Backend Unit Tests

The project includes a test project (`NerdsHubAPI.Tests`) containing unit tests for backend services.

To set up the test project, navigate to the solution's root directory and run:

```bash
dotnet add NerdsHubAPI.Tests reference NerdsHubAPI/NerdsHubAPI.csproj
```
(Run this command only if the test project doesn't already reference the API project.)

To run the tests:

```bash
dotnet test
```

This will build the projects and execute the available tests, displaying the results in the terminal.

### Setting Up User Secrets

for more information (right-click `NerdsHubAPI` → Manage User Secrets).

Add the following secrets:
```bash
dotnet user-secrets set "Jwt:Key" "your_own_jwt_key"
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=NerdsHubdb;Username=postgres;Password=your_password"
dotnet user-secrets set "Mux:TokenId" "your_mux_token_id"
dotnet user-secrets set "Mux:TokenSecret" "your_mux_token_secret"
dotnet user-secrets set "Mux:WebhookSecret" "your_webhook_signing_secret"
```

### Database Setup

This project uses PostgreSQL.

Create a database, preferably named `NerdsHubdb`, then run the migrations using Visual Studio's **NuGet Package Manager Console** (Tools → NuGet Package Manager → Package Manager Console).

If the project doesn't already include an initial migration, run:

```powershell
Add-Migration InitialRelease
```

Then run:

```powershell
Update-Database
```

This will create all the required database tables and relationships.
### Mux Setup

This project currently uses Mux for video storage and delivery (it can be slow, but it's good for testing). Images are stored in the backend's `wwwroot` folder.

To use Mux, you need to create an account.

1. Go to **Settings → Access Tokens → Create New Token**.
2. Give the token a name and select the required permissions (**Mux Video Read** and **Mux Video Write**).
3. Save the Token ID and Secret Key in User Secrets.

Next, you need to create a webhook to enable certain features, such as retrieving the playback ID.

1. Go to **Settings → Webhooks → Create New Webhook**.
2. Enter your backend's public endpoint URL.
3. Save the generated signing secret in User Secrets.

Since a webhook requires a publicly accessible URL, you can still test it locally using ngrok to create a temporary URL.

1. Download ngrok and create an account on their website.
2. In the ngrok terminal, configure your authentication token:

```bash
ngrok config add-authtoken YOUR_AUTHTOKEN
```

Replace `YOUR_AUTHTOKEN` with the token provided by the ngrok website.

3. Start the tunnel using your ASP.NET Core API's local URL:

```bash
ngrok http YOUR_BACKEND_PORT
```

4. Copy the public URL provided by ngrok. It will look something like:

```text
https://shredding-speak-rise.ngrok-free.dev
```

5. Add this URL to your Mux webhook endpoint, followed by your webhook route (for example, `/api/MuxWebhook`).

Now, incoming webhook traffic from Mux can reach your local backend through ngrok.

### Known Dependency Warning

This project currently uses Fiber (Three.js), which has a dependency warning. Hopefully, it will be resolved in future updates of the library.

### Content Moderation Notice

The backend includes a `Data/Profanity` folder containing profanity word lists in multiple languages. These files contain offensive and inappropriate language and are used by the backend's content moderation system to detect potentially inappropriate content.

## Future Development

I am experimenting with other features, so expect more third-party tools and integrations in the future.
