// The made-up Goodreads export, so visitors can see the format and test the upload.
import sample from '../../demos/book-planner/sample-goodreads.csv?raw';

export const GET = () => new Response(sample, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
