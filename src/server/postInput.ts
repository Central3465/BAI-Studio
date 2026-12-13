import { field, type Errors } from './forms';
import { newsCategories } from '../data/news';
import { isProduct } from './roles';
import type { PostInput, PostingInput } from './content';
import { employmentTypes } from '../data/careers';

export function readPost(form: FormData): { input: PostInput; errors: Errors } {
  const product = field(form, 'product', 30);
  const input: PostInput = {
    title: field(form, 'title', 150),
    summary: field(form, 'summary', 300),
    body: field(form, 'body', 50000),
    category: field(form, 'category', 40),
    product: isProduct(product) ? product : null,
    published: form.get('published') === '1',
  };
  const errors: Errors = {};
  if (!input.title) errors.title = 'Add a title.';
  if (!input.summary) errors.summary = 'Add a short summary.';
  if (input.body.length < 20) errors.body = 'Write the article (at least 20 characters).';
  if (!(newsCategories as readonly string[]).includes(input.category)) errors.category = 'Choose a category.';
  return { input, errors };
}

export function readPosting(form: FormData): { input: PostingInput; errors: Errors } {
  const closing = field(form, 'closing_date', 10);
  const input: PostingInput = {
    title: field(form, 'title', 150),
    department: field(form, 'department', 80),
    team: field(form, 'team', 80) || null,
    type: field(form, 'type', 30),
    location: field(form, 'location', 100),
    summary: field(form, 'summary', 1000),
    responsibilities: field(form, 'responsibilities', 5000),
    requirements: field(form, 'requirements', 5000),
    closing_date: closing || null,
  };
  const errors: Errors = {};
  if (!input.title) errors.title = 'Add a job title.';
  if (!input.department) errors.department = 'Choose a department.';
  if (!(employmentTypes as string[]).includes(input.type)) errors.type = 'Choose an employment type.';
  if (!input.location) errors.location = 'Add a location, e.g. Remote (UK).';
  if (input.summary.length < 20) errors.summary = 'Add a summary (at least 20 characters).';
  if (closing && !/^\d{4}-\d{2}-\d{2}$/.test(closing)) errors.closing_date = 'Use a valid date.';
  return { input, errors };
}
