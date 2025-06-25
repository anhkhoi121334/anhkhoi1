import type { NextApiRequest, NextApiResponse } from 'next';
import ophimAPI from '@/services/api/ophim';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Only allow GET requests
    if (req.method !== 'GET') {
      return res.status(405).json({ message: 'Method not allowed' });
    }

    // Fetch data from Ophim API
    const data = await ophimAPI.getHome();
    
    // Return the response
    return res.status(200).json(data);
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ 
      message: 'Failed to fetch movie data',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
} 