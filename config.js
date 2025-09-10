// Configuration file for Streamflow Staking Education Platform
module.exports = {
  // Solana network configuration
  solana: {
    rpcUrl: process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com',
    commitment: 'confirmed'
  },
  
  // Streamflow API configuration
  streamflow: {
    apiUrl: process.env.STREAMFLOW_API || 'https://api.streamflow.finance',
    stakingApiUrl: process.env.STREAMFLOW_STAKING_API || 'https://staking.streamflow.finance'
  },
  
  // STREAM token configuration
  stream: {
    mintAddress: process.env.STREAM_MINT || '5oVNBeEEQvYi1cX3ir8Dx5n1P7pdxydbGF2X4TxVusJm',
    decimals: 9
  },
  
  // Server configuration
  server: {
    port: process.env.PORT || 3001,
    cors: {
      origin: '*',
      credentials: true
    }
  },
  
  // Educational content configuration
  education: {
    refreshInterval: 30000, // 30 seconds
    animationDelay: 100, // milliseconds
    maxRetries: 3
  }
};
