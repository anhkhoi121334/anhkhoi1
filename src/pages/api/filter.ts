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

    const { year, page = 1, category, country } = req.query;

    // Validate page
    const pageNumber = Array.isArray(page) ? parseInt(page[0]) : parseInt(page as string);
    if (isNaN(pageNumber) || pageNumber < 1) {
      return res.status(400).json({ message: 'Invalid page number' });
    }

    // Validate year if provided
    let yearNumber: number | undefined;
    if (year) {
      yearNumber = Array.isArray(year) ? parseInt(year[0]) : parseInt(year as string);
      if (isNaN(yearNumber)) {
        return res.status(400).json({ message: 'Invalid year' });
      }
    }

    // Validate category if provided
    let categorySlug: string | undefined;
    if (category) {
      categorySlug = Array.isArray(category) ? category[0] : category;
    }

    // Validate country if provided
    let countrySlug: string | undefined;
    if (country) {
      countrySlug = Array.isArray(country) ? country[0] : country;
    }

    // Fetch filtered data from Ophim API
    const data = await ophimAPI.getFilteredMovies({
      year: yearNumber,
      category: categorySlug,
      country: countrySlug,
      page: pageNumber
    });
    
    // Return the response
    return res.status(200).json(data);
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ 
      message: 'Failed to fetch filtered movies',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
} 