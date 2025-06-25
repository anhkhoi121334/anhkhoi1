import type { NextApiRequest, NextApiResponse } from 'next';
import ophimAPI, { OphimListType } from '@/services/api/ophim';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Only allow GET requests
    if (req.method !== 'GET') {
      return res.status(405).json({ message: 'Method not allowed' });
    }

    const { type, page = 1 } = req.query;

    // Validate type
    if (!type || Array.isArray(type)) {
      return res.status(400).json({ message: 'Invalid list type' });
    }

    // Validate page
    const pageNumber = Array.isArray(page) ? parseInt(page[0]) : parseInt(page as string);
    if (isNaN(pageNumber) || pageNumber < 1) {
      return res.status(400).json({ message: 'Invalid page number' });
    }

    // Check if the list type is valid
    const validListTypes = Object.values(OphimListType);
    if (!validListTypes.includes(type as OphimListType) && !type.startsWith('phim-')) {
      return res.status(400).json({ 
        message: 'Invalid list type', 
        validTypes: validListTypes 
      });
    }

    // Fetch list data from Ophim API
    const data = await ophimAPI.getMoviesByList(type, pageNumber);
    
    // Return the response
    return res.status(200).json(data);
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ 
      message: 'Failed to fetch movie list',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
} 