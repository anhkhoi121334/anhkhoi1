import { NextApiRequest, NextApiResponse } from 'next';
import ophimAPI from '../../services/api/ophim';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const response = await ophimAPI.getCountries();
    res.status(200).json(response);
  } catch (error) {
    console.error('Error fetching countries:', error);
    res.status(500).json({ error: 'Failed to fetch countries' });
  }
} 