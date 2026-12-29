// The book list and the made-up reader, fetched by /books once the page is open.
import catalogue from '../../demos/book-planner/catalogue.psv?raw';
import sample from '../../demos/book-planner/sample-goodreads.csv?raw';

export const GET = () => new Response(JSON.stringify({ catalogue, sample }), { headers: { 'Content-Type': 'application/json' } });
