## Backend + Blockchain Developer Assessment

IdeaVault is a full-stack mini project that demonstrates the required skills across Solidity, Hardhat, Node.js (TypeScript), Express, MongoDB, and real-time blockchain event ingestion.

### Architecture at a Glance
- **Smart contract**: `contracts/IdeaRegistry.sol` keeps a sequential registry of submitted ideas and emits an `IdeaSubmitted` event.
- **Hardhat tooling**: `hardhat.config.ts` + `scripts/deploy.ts` to compile and deploy to Sepolia (or any EVM testnet).
- **Express + TypeScript API**: `src/app.ts` exposes POST/GET endpoints, persists user intent in MongoDB, and forwards writes to the contract through ethers.
- **Event listener**: `src/listeners/ideaListener.ts` subscribes to `IdeaSubmitted` events and syncs block metadata back into MongoDB.
- **MongoDB models**: `IdeaRequest` stores API requests + tx data, `IdeaEvent` stores on-chain events and block context.

### Smart Contract
`IdeaRegistry.sol` offers:
- `submitIdea(string title, string description)` → stores the payload, increments an id counter, and emits `IdeaSubmitted`.
- `getIdea(uint256 id)` → fetches the on-chain struct.
- Event payload includes `ideaId`, `submitter`, `title`, `description`, `timestamp`.

> **Deployment target**: Sepolia (chain id `11155111`). The deployment script prints the contract address that should be copied into `CONTRACT_ADDRESS`.

### Backend APIs
| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/ideas` | Validates payload, persists it, calls `submitIdea` on the contract, and stores tx metadata. |
| `GET` | `/api/ideas` | Returns all stored requests (plus any blockchain metadata that has synced). |
| `GET` | `/health` | Liveness probe. |

Both DB collections (`IdeaRequest`, `IdeaEvent`) retain Mongo timestamps, tx hash, block number, and event args for analytics.

### Event Listener
Run separately via `npm run listener`. It:
1. Reuses the same env-configured ethers provider/wallet.
2. Listens to `IdeaSubmitted`.
3. Upserts the decoded event in `IdeaEvent`.
4. Backfills the originating `IdeaRequest` record (idea id + tx hash + confirmed status).

### Prerequisites
- Node.js >= 18
- MongoDB instance (local or Atlas)
- Testnet RPC endpoint (Infura / Alchemy) and funded wallet private key

### Environment Variables
Copy `env.example` to `.env` and fill in values:
```
MONGODB_URI=mongodb://localhost:27017/usquare
PORT=4000
CHAIN_RPC_URL=https://sepolia.infura.io/v3/<key>
CHAIN_ID=11155111
PRIVATE_KEY=0x<hex-private-key>
CONTRACT_ADDRESS=0x<deployed-contract>
CONFIRMATIONS=1
```

### Setup
```bash
npm install
npx hardhat compile
```

### Deploying the Contract
1. Ensure `PRIVATE_KEY`, `CHAIN_RPC_URL`, and `CHAIN_ID` are set in `.env`.
2. Run `npm run deploy`.
3. Copy the printed contract address into `.env` (`CONTRACT_ADDRESS`).

**✅ Deployed Contract Details:**
- **Address:** `0x290888F3418AE32D1dA9E5599F0fda82aBf87759`
- **Network:** Sepolia Testnet (Chain ID: 11155111)
- **Etherscan:** https://sepolia.etherscan.io/address/0x290888F3418AE32D1dA9E5599F0fda82aBf87759
- **Deployer:** `0x45c48283Fd3C5343074AdAE65F0E1AEa6bE23554`

---

## Getting Started

### Step 1: Start MongoDB

Make sure MongoDB is running on your machine:

```bash
# Check if MongoDB is running
mongosh --eval "db.version()"

# If not running, start it (macOS with Homebrew):
brew services start mongodb-community

# Or if installed differently:
mongod --dbpath /path/to/your/data
```

**Alternative:** If you don't have MongoDB locally, you can use MongoDB Atlas (cloud):
- Sign up at https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get your connection string
- Update `MONGODB_URI` in `.env`

### Step 2: Start the Backend API

Open a **terminal window** and run:

```bash
npm run dev
```

You should see:
```
✅ MongoDB connected
🚀 Server running on http://localhost:4000
```

The API will be available at:
- **Health check:** http://localhost:4000/health
- **API Base:** http://localhost:4000/api

### Step 3: Start the Event Listener

Open **another terminal window** and run:

```bash
npm run listener
```

You should see:
```
✅ MongoDB connected
👂 Listening for IdeaSubmitted events on 0x290888F3418AE32D1dA9E5599F0fda82aBf87759
```

This listener will:
- Watch for new `IdeaSubmitted` events from your contract
- Automatically sync event data to MongoDB
- Update request statuses when transactions are confirmed

**Keep this running in the background!**

### Step 4: Test the API

#### Test 1: Submit an Idea (POST)

```bash
curl -X POST http://localhost:4000/api/ideas \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Idea",
    "description": "This is a test idea that will be stored on-chain and in MongoDB",
    "walletAddress": "0x45c48283Fd3C5343074AdAE65F0E1AEa6bE23554"
  }'
```

**Expected Response:**
```json
{
  "message": "Idea submitted",
  "data": {
    "request": {
      "_id": "...",
      "title": "My First Idea",
      "description": "...",
      "walletAddress": "0x45c48283Fd3C5343074AdAE65F0E1AEa6bE23554",
      "status": "confirmed",
      "transactionHash": "0x...",
      "ideaId": 1,
      "createdAt": "...",
      "updatedAt": "..."
    },
    "transactionHash": "0x..."
  }
}
```

#### Test 2: Get All Ideas (GET)

```bash
curl http://localhost:4000/api/ideas
```

**Expected Response:**
```json
{
  "data": [
    {
      "_id": "...",
      "title": "My First Idea",
      "description": "...",
      "walletAddress": "0x45c48283Fd3C5343074AdAE65F0E1AEa6bE23554",
      "transactionHash": "0x...",
      "ideaId": 1,
      "status": "confirmed",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ]
}
```

#### Test 3: Health Check

```bash
curl http://localhost:4000/health
```

### Step 5: Verify Everything Works

1. ✅ **Backend running** - Check http://localhost:4000/health
2. ✅ **Listener running** - Should show "Listening for IdeaSubmitted events"
3. ✅ **Submit an idea** - POST to `/api/ideas`
4. ✅ **Check MongoDB** - The event listener should sync the blockchain event
5. ✅ **Get ideas** - GET `/api/ideas` should show your submitted idea with `ideaId` and `status: "confirmed"`

---

## MongoDB Collections

- **`IdeaRequest`**: Stores API requests with title, description, walletAddress, tx hash, ideaId, status (`pending/confirmed/failed`), timestamps, error message.
- **`IdeaEvent`**: Stores on-chain events with ideaId, submitter, title, description, blockNumber, timestamp, transactionHash, timestamps.

---

## How It Works

### Data Flow

1. **POST /api/ideas** → Validates input → Saves to MongoDB → Calls smart contract → Returns tx hash
2. **Event Listener** → Watches blockchain → Catches `IdeaSubmitted` event → Saves to MongoDB → Updates request status
3. **GET /api/ideas** → Returns all ideas from MongoDB (including blockchain data)

### Architecture Flow

```
User Request → Express API → MongoDB (save request)
                    ↓
              Smart Contract (submitIdea)
                    ↓
              Blockchain Event (IdeaSubmitted)
                    ↓
              Event Listener → MongoDB (sync event data)
                    ↓
              GET /api/ideas → Returns complete data
```

---

## Troubleshooting

### MongoDB Connection Error
```bash
# Check if MongoDB is running
ps aux | grep mongod

# Start MongoDB if needed
brew services start mongodb-community
```

### Backend Won't Start
- Check if port 4000 is already in use: `lsof -i :4000`
- Verify all environment variables are set in `.env`
- Check MongoDB connection string

### Event Listener Not Catching Events
- Make sure the listener is running
- Verify `CONTRACT_ADDRESS` in `.env` matches the deployed contract (`0x290888F3418AE32D1dA9E5599F0fda82aBf87759`)
- Check that transactions are actually being mined (check Etherscan)

### API Returns 500 Error
- Check backend logs for error messages
- Verify contract address is correct
- Ensure wallet has enough ETH for gas fees
- Verify RPC endpoint is accessible

### Folder Structure
```
contracts/          # Solidity sources
scripts/            # Hardhat deploy script
abi/                # ABI surfaced to the backend
src/
  app.ts            # Express bootstrap
  routes/           # REST routers
  controllers/      # Request handlers
  services/         # Mongo + blockchain integrations
  models/           # Mongoose schemas
  listeners/        # Event consumer
```

### Quick Start Commands

```bash
# Install dependencies
npm install

# Compile contracts
npx hardhat compile

# Deploy contract (already done - see contract details above)
npm run deploy

# Start backend API (Terminal 1)
npm run dev

# Start event listener (Terminal 2)
npm run listener
```

---

## Project Summary

This project demonstrates a complete backend + blockchain integration:

✅ **Smart Contract** - Deployed on Sepolia testnet at `0x290888F3418AE32D1dA9E5599F0fda82aBf87759`  
✅ **Express API** - TypeScript backend with MongoDB integration  
✅ **Event Listener** - Real-time blockchain event syncing to MongoDB  
✅ **Full Stack** - Complete data flow from API → Blockchain → Database  

### Key Features Demonstrated

- Solidity smart contract development with events
- Hardhat deployment to testnet
- Express.js REST API with TypeScript
- MongoDB integration with Mongoose
- Real-time blockchain event listening with ethers.js
- Error handling and transaction management
- Environment-based configuration

### Notes & Future Enhancements
- Add Jest tests around controllers + services
- Add Swagger / Postman collection for easier API exploration
- Cache verified events in Redis for faster reads
- Optional multi-network support through env-based provider factory
- Add authentication and authorization
- Implement rate limiting
- Add comprehensive logging and monitoring

