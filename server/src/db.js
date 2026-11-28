import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import pg from 'pg';

const { Pool } = pg;
const schemaPath = fileURLToPath(new URL('./schema.sql', import.meta.url));

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSLMODE === 'require' ? { rejectUnauthorized: true } : undefined,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

const seedProducts = [
  {
    id: 'dreams-sm',
    slug: 's-m',
    size: 'S/M',
    name: 'Dreams S/M Sanitary Panties',
    short_name: '10 individually sealed',
    price: 750,
    image: '/images/S_M (1).png',
    alt: 'Dreams S/M sanitary panties pack',
    pack: '10 individually sealed pieces',
    description: 'A pack of 10 individually sealed sanitary panties, designed for comfort, leak protection and everyday confidence.',
    badge: '10 sealed pieces',
    details: ['Size S/M', '10 individually sealed panties', 'High waist comfort', 'Discreet leak protection'],
  },
  {
    id: 'dreams-sm-test',
    slug: 's-m-test',
    size: 'S/M',
    name: 'Dreams S/M Sanitary Panties (Test Product)',
    short_name: 'Temporary checkout test',
    price: 1,
    image: '/images/S_M (1).png',
    alt: 'Test listing copied from Dreams S/M sanitary panties',
    pack: 'Test listing copied from the S/M product',
    description: 'Temporary public test listing for verifying live checkout and order emails. This is not a discounted commercial product.',
    badge: 'TEST PRODUCT · KSh 1',
    details: ['Temporary live checkout test listing', 'Copied from the regular S/M product', 'Not a discounted commercial product'],
  },
  {
    id: 'dreams-ml',
    slug: 'm-l',
    size: 'M/L',
    name: 'Dreams M/L Sanitary Panties',
    short_name: 'High waist comfort',
    price: 800,
    image: '/images/M_L (1).png',
    alt: 'Dreams M/L sanitary panties pack',
    pack: '10 individually sealed pieces',
    description: 'A pack of 10 individually sealed sanitary panties, with a soft, secure high waist for periods and postpartum care.',
    badge: '10 sealed pieces',
    details: ['Size M/L', '10 individually sealed panties', 'Soft, secure high waist', 'Periods and postpartum care'],
  },
  {
    id: 'dreams-lxl',
    slug: 'l-xl',
    size: 'L/XL',
    name: 'Dreams L/XL Sanitary Panties',
    short_name: 'Comfortable coverage',
    price: 800,
    image: '/images/L_XL (2).png',
    alt: 'Dreams L/XL sanitary panties pack',
    pack: '10 individually sealed pieces',
    description: 'A pack of 10 individually sealed sanitary panties, with comfortable protection for fuller coverage and peace of mind.',
    badge: '10 sealed pieces',
    details: ['Size L/XL', '10 individually sealed panties', 'High waist comfort', 'Comfortable fuller coverage'],
  },
];

export async function initializeDatabase() {
  const schema = await readFile(schemaPath, 'utf8');
  await pool.query(schema);
  for (const product of seedProducts) {
    await pool.query(
      `INSERT INTO products
        (id, slug, size, name, short_name, price, image, alt, pack, description, badge, details, active, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, TRUE, NOW())
       ON CONFLICT (id) DO UPDATE SET
         slug = EXCLUDED.slug,
         size = EXCLUDED.size,
         name = EXCLUDED.name,
         short_name = EXCLUDED.short_name,
         price = EXCLUDED.price,
         image = EXCLUDED.image,
         alt = EXCLUDED.alt,
         pack = EXCLUDED.pack,
         description = EXCLUDED.description,
         badge = EXCLUDED.badge,
         details = EXCLUDED.details,
         active = TRUE,
         updated_at = NOW()`,
      [
        product.id, product.slug, product.size, product.name, product.short_name,
        product.price, product.image, product.alt, product.pack, product.description,
        product.badge, JSON.stringify(product.details),
      ],
    );
  }
}
