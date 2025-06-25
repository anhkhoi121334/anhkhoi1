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

    const { keyword, page = 1 } = req.query;

    // Validate keyword
    if (!keyword || (Array.isArray(keyword) && !keyword[0]) || (typeof keyword === 'string' && !keyword.trim())) {
      return res.status(400).json({ message: 'Keyword is required' });
    }

    // Validate page
    const pageNumber = Array.isArray(page) ? parseInt(page[0]) : parseInt(page as string);
    if (isNaN(pageNumber) || pageNumber < 1) {
      return res.status(400).json({ message: 'Invalid page number' });
    }

    // Extract keyword as string
    const searchKeyword = Array.isArray(keyword) ? keyword[0] : keyword;

    // Fetch search results from Ophim API
    const data = await ophimAPI.searchMovies(searchKeyword, pageNumber);
    
    // Return the response
    return res.status(200).json(data);
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ 
      message: 'Failed to search movies',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
} 