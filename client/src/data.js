export const products = [
  {
    id: 'dreams-sm',
    slug: 's-m',
    size: 'S/M',
    name: 'Dreams S/M Period Panties',
    shortName: '10 individually sealed',
    price: 750,
    image: '/images/S_M.png',
    images: ['/images/S_M.png', '/images/S_M (2).png'],
    alt: 'Dreams S/M period panties pack',
    pack: '10 individually sealed pieces',
    description: 'A pack of 10 individually sealed period panties, designed for comfort, leak protection and everyday confidence.',
    badge: '10 sealed pieces',
    details: ['Size S/M', '10 individually sealed panties', 'High waist comfort', 'Discreet leak protection'],
  },
  {
    id: 'dreams-ml',
    slug: 'm-l',
    size: 'M/L',
    name: 'Dreams M/L Period Panties',
    shortName: 'High waist comfort',
    price: 800,
    image: '/images/M_L.png',
    images: ['/images/M_L.png', '/images/M_L(2).png', '/images/M_L(3).png'],
    alt: 'Dreams M/L period panties pack',
    pack: '10 individually sealed pieces',
    description: 'A pack of 10 individually sealed period panties, with a soft, secure high waist for periods and postpartum care.',
    badge: '10 sealed pieces',
    details: ['Size M/L', '10 individually sealed panties', 'Soft, secure high waist', 'Periods and postpartum care'],
  },
  {
    id: 'dreams-lxl',
    slug: 'l-xl',
    size: 'L/XL',
    name: 'Dreams L/XL Period Panties',
    shortName: 'Comfortable coverage',
    price: 800,
    image: '/images/L_XL.png',
    images: ['/images/L_XL.png', '/images/L_XL(2).png'],
    alt: 'Dreams L/XL period panties pack',
    pack: '10 individually sealed pieces',
    description: 'A pack of 10 individually sealed period panties, with comfortable protection for fuller coverage and peace of mind.',
    badge: '10 sealed pieces',
    details: ['Size L/XL', '10 individually sealed panties', 'High waist comfort', 'Comfortable fuller coverage'],
  },
];

const retailStockistGroups = [
  {
    county: 'Nairobi County',
    towns: [
      { town: 'Biashara Street', outlets: [['Made for Mum Baby Shop', 'Baby Shop'], ['Victoria Kids Baby Shop', 'Baby Shop']] },
      { town: 'Mwiki / Rongai', outlets: [['Rongai Supermarket, Mwiki', 'Supermarket'], ['Sherry Baby Shop, Mwiki', 'Baby Shop']] },
      { town: 'Kamukunji', outlets: [['Nazareth Baby Shop', 'Baby Shop'], ['Seran Baby Shop', 'Baby Shop']] },
      { town: 'OTC Mall', outlets: [['Lavana Baby Shop', 'Baby Shop'], ['Shammah Baby Shop', 'Baby Shop'], ['Lukywisy Baby Shop', 'Baby Shop'], ['Divine Baby Shop', 'Baby Shop'], ['Pattmatt Baby Shop', 'Baby Shop']] },
      { town: 'Eastleigh', outlets: [['Cosoble Baby Shop', 'Baby Shop'], ['Elite Baby Shop', 'Baby Shop'], ['G68 Tokyo Baby Shop', 'Baby Shop'], ['Mama UK Baby Shop', 'Baby Shop']] },
    ],
  },
  {
    county: 'Kiambu County',
    towns: [
      { town: 'Kiambu Town', outlets: [['Smarthome Supermarket', 'Supermarket'], ['Pearl Baby Shop, Bypass', 'Baby Shop']] },
      { town: 'Ruiru', outlets: [['Cate Baby Shop', 'Baby Shop']] },
      { town: 'Thika', outlets: [['Amie Baby Shop', 'Baby Shop'], ["Mum's Heart Baby Shop", 'Baby Shop'], ['Bambi Baby Shop', 'Baby Shop']] },
      { town: 'Kenol', outlets: [['Lulu Baby Shop, Kenol', 'Baby Shop']] },
    ],
  },
  {
    county: 'Embu County',
    towns: [{ town: 'Town not specified', outlets: [['Cylet Supermarket', 'Supermarket'], ['Shadoo Baby Shop', 'Baby Shop']] }],
  },
  {
    county: 'Nakuru County',
    towns: [
      { town: 'Nakuru Town', outlets: [['Jamaa Supermarket', 'Supermarket'], ['SAM Textile', 'Textile Shop'], ['Wa Morgan', 'Unclassified retailer'], ['Woolmatt Supermarket', 'Supermarket']] },
      { town: 'Gilgil', outlets: [['Nafuu Supermarket', 'Supermarket'], ['Anaweza Supermarket', 'Supermarket'], ['Migingo Supermarket', 'Supermarket']] },
    ],
  },
  {
    county: 'Nyandarua County',
    towns: [{ town: 'Olkalau', outlets: [['Jamaa Supermarket', 'Supermarket'], ['Jupiter Baby Shop', 'Baby Shop']] }],
  },
  {
    county: 'Kirinyaga County',
    towns: [{ town: 'Mwea', outlets: [['Sharon Baby Shop', 'Baby Shop'], ['7D Baby Shop, Mwea', 'Baby Shop']] }],
  },
  {
    county: 'Uasin Gishu County',
    towns: [{ town: 'Eldoret', outlets: [['Transmattress Supermarket', 'Supermarket'], ['Wa Morgan', 'Unclassified retailer']] }],
  },
  {
    county: 'Trans Nzoia County',
    towns: [{ town: 'Kitale', outlets: [['Transmattress Supermarket', 'Supermarket']] }],
  },
  {
    county: 'Kakamega County',
    towns: [{ town: 'Kakamega', outlets: [['Wa Morgan, Kakamega Branch', 'Unclassified retailer']] }],
  },
  {
    county: 'Nyeri County',
    towns: [
      { town: 'Nyeri Town', outlets: [["Mum's Baby Shop", 'Baby Shop'], ['Little Crown Baby Shop', 'Baby Shop']] },
      { town: 'Karatina', outlets: [['Keshia Baby Shop', 'Baby Shop']] },
    ],
  },
  {
    county: 'Kisumu County',
    towns: [{ town: 'Town not specified', outlets: [['Dotty Baby Shop', 'Baby Shop'], ['Lydiah Baby Shop', 'Baby Shop'], ['Smart Kids Baby Shop', 'Baby Shop']] }],
  },
  {
    county: 'Mombasa County',
    towns: [
      { town: 'Marikiti', outlets: [['Abbus Baby Shop', 'Baby Shop'], ['Fatmas Baby Shop', 'Baby Shop'], ['Macho Baby Shop', 'Baby Shop'], ['Mabrook Wholesalers', 'Wholesaler'], ['Mayani Baby Shop', 'Baby Shop']] },
    ],
  },
  {
    county: 'Kilifi County',
    towns: [
      { town: 'Malindi', outlets: [['Nara Baby Shop', 'Baby Shop'], ['Kids Island Baby Shop', 'Baby Shop']] },
    ],
  },
  {
    county: 'Kwale County',
    towns: [
      { town: 'Ukunda', outlets: [['Evelyn Chemist', 'Chemist']] },
    ],
  },
];

export const retailStockists = retailStockistGroups.flatMap(({ county, towns }) => towns.flatMap(({ town, outlets }) => (
  outlets.map(([name, type]) => ({ name, type, county, town, network: 'Retail' }))
)));

export const defweLocations = [
  'Eastleigh',
  'DOD (Department Of Defence)',
  'Karen',
  'Langata',
  'Thika',
  'Kisumu',
  'Kahawa',
  'Embakasi',
  'Gilgil',
].map((town) => ({ name: 'DEFWE', type: 'Distribution location', county: 'DEFWE network', town, network: 'DEFWE' }));

export const stockists = [...retailStockists, ...defweLocations];
export const stockistCounties = retailStockistGroups.map(({ county }) => county);

export const articles = [
  {
    slug: 'how-to-choose-period-panties',
    title: 'How to Choose Period Panties',
    category: 'Choosing a product',
    description: 'A thoughtful checklist for comparing size, product information, intended use and disposal instructions.',
    sections: [
      ['Start with the product information', 'Dreams packs contain 10 individually sealed period panties. Review the product details and contact us if you need more information.'],
      ['Use the Dreams size guide', 'Compare your hips and UK dress size with our indicative chart. If between sizes, choose the larger size for comfort and coverage.'],
      ['Consider fit and personal preference', 'Think about the fit and design you prefer. Product claims and features should be checked against the actual packaging.'],
      ['Read the instructions', 'Before use, review the instructions for wearing, removal and disposal. Do not flush disposable sanitary products.'],
    ],
  },
  {
    slug: 'period-panties-kenya',
    title: 'Period Panties in Kenya: What to Know Before Buying',
    category: 'Buying guide',
    description: 'What to check when comparing sizes, pack quantities, prices and delivery information.',
    sections: [
      ['Compare like for like', 'Check the size, pack quantity and design details for each option. Dreams currently lists S/M, M/L and L/XL.'],
      ['Check the final price', 'S/M is KSh 750 per pack; M/L and L/XL are KSh 800 per pack. Checkout shows the delivery charge for your selected zone before you pay.'],
      ['Look for clear seller information', 'An online store should clearly explain how to contact the seller, what happens after an order and how delivery works.'],
      ['Make an informed choice', 'Review the manufacturer’s sizing and product instructions. If you have questions about suitability, contact the seller or a qualified healthcare professional.'],
    ],
  },
  {
    slug: 'disposable-period-panties-vs-other-period-products',
    title: 'Disposable Period Panties vs Other Period Products',
    category: 'Period care',
    description: 'A neutral guide to considering different menstrual products and their intended use.',
    sections: [
      ['Different products, different instructions', 'Menstrual products vary in design, intended use and care. Read the manufacturer’s directions for every product you consider.'],
      ['Think about your own needs', 'Fit, comfort, routine and personal preference can all matter. There is no single option that suits everyone.'],
      ['Review the details', 'Compare product specifications and limitations rather than relying on assumptions based on a product name or image.'],
      ['Consider disposal', 'Follow the package disposal instructions and local waste guidance. Do not flush disposable sanitary products down the toilet.'],
    ],
  },
  {
    slug: 'postpartum-hygiene-products',
    title: 'How to Choose a Postpartum Hygiene Product',
    category: 'Postpartum care',
    description: 'Questions to consider when reviewing personal care products after childbirth.',
    sections: [
      ['Follow your care team’s advice', 'Recovery needs differ. Ask your maternity-care professional which products are appropriate for your circumstances.'],
      ['Check intended use', 'Dreams are designed for periods and postpartum care. Personal recovery needs differ, so follow the advice of your maternity-care professional.'],
      ['Read the instructions', 'Review the manufacturer’s directions, precautions and disposal information before use.'],
      ['Ask for help', 'If you are uncertain about a product or experience concerning symptoms, contact a qualified healthcare professional.'],
    ],
  },
  {
    slug: 'disposable-sanitary-product-disposal',
    title: 'How to Dispose of Disposable Sanitary Products',
    category: 'Everyday care',
    description: 'Simple disposal reminders for disposable personal care products.',
    sections: [
      ['Follow the package', 'Always check the product packaging for the manufacturer’s disposal instructions.'],
      ['Use local waste guidance', 'Dispose of used products according to local waste-management guidance.'],
      ['Never flush', 'Disposable sanitary products should not be flushed down the toilet.'],
    ],
  },
  {
    slug: 'period-panty-size-guide',
    title: 'Understanding Period Panty Sizes',
    category: 'Sizing',
    description: 'How to use a size guide and what to do when you need more information.',
    sections: [
      ['Start with measurements', 'Compare the indicative Dreams hip guide and UK dress-size range rather than relying on a size label alone.'],
      ['Compare carefully', 'Use the indicative hip and UK dress-size guides for S/M, M/L and L/XL. If you are between sizes, choose the larger size for comfort and coverage.'],
      ['Ask before ordering', 'If you fall between sizes or cannot find the correct chart, contact customer support before purchasing.'],
    ],
  },
];

export const faqs = [
  ['What are Dreams Period Panties?', 'Dreams are disposable period panties designed for comfort, discreet protection and peace of mind. Each panty is individually sealed.'],
  ['Are they for periods or light leaks?', 'Dreams are designed for periods, heavy-flow days and nights, postpartum bleeding, and light leaks. Choose what feels right for your needs.'],
  ['Can I wear them like normal underwear?', 'Yes. Put them on like regular underwear. The soft, high-waist design is made to feel secure and comfortable.'],
  ['Are they disposable?', 'Yes. After use, roll up and wrap the panty, then put it in a bin. Do not flush it.'],
  ['How many come in one pack?', 'Each pack contains 10 individually sealed period panties.'],
  ['What sizes are available?', 'S/M, M/L and L/XL. The size guide includes an indicative hip and UK dress-size range for each option. If between sizes, choose the larger size for comfort and coverage.'],
  ['Do you offer wholesale?', 'Yes. We welcome enquiries from pharmacies, supermarkets, retailers, distributors and women’s health partners. Wholesale cartons contain 24 packs.'],
  ['Where do you deliver?', 'We deliver across Kenya. Select your delivery zone and enter the full delivery address during checkout.'],
  ['How quickly do you deliver?', 'Orders are expected to be delivered within 1–2 business days.'],
  ['How much does delivery cost?', 'Delivery is free in Nairobi CBD, KSh 300 in other Nairobi areas, KSh 350 in the listed Nairobi Metropolitan areas, and KSh 400 in other parts of Kenya. The fee is shown in your checkout total.'],
  ['How do I place an order?', 'Add products to your cart, enter your contact and delivery details, select a delivery zone and review the full total. Approve the M-Pesa STK prompt with your PIN. The order is marked paid only after the payment is verified.'],
  ['Where can I buy Dreams?', 'Shop directly through the online store, or message us with your town to confirm current retailer availability before visiting.'],
  ['Can I return a product?', 'Please contact customer support about incorrect, incomplete or damaged orders. Hygiene-related restrictions are subject to applicable consumer-protection requirements.'],
  ['Can I stock Dreams products?', 'Retailers and other businesses can submit a wholesale enquiry using the Partner With Dreams form.'],
];

export const pageContent = {
  about: {
    title: 'About Dreams Period Panties',
    intro: 'Dreams was created by our family after we experienced the stress of leaks, stained clothes, sleepless nights and not feeling fully protected during our periods. As sisters, with the support of our parents, we wanted to create something that gives women peace of mind, comfort, confidence and dignity.',
    sections: [
      ['Made by women who understand', '“This was made for me, by people who understand what I go through.” Dreams exists to support women through real life, from first periods to motherhood, postpartum recovery and beyond.'],
      ['Our mission', 'To give women peace of mind, comfort, confidence and dignity through reliable, discreet period and postpartum protection.'],
      ['Our brand promise', 'Period Protection reimagined. We aim to communicate clearly and provide accurate product information.'],
      ['What we stand for', 'Comfort, confidence, dignity and care for women through the real moments of life.'],
    ],
  },
  'how-it-works': {
    title: 'How Dreams Period Panties Work',
    intro: 'Dreams are designed to be simple to wear and easy to dispose of. Every panty comes individually sealed.',
    sections: [
      ['01 — Wear', 'Put on Dreams like normal underwear. The soft, secure, high-waist fit is designed to stay in place.'],
      ['02 — Day or night', 'Made for periods, heavy-flow days and nights, postpartum bleeding and light leaks.'],
      ['03 — Remove', 'After use, gently tear at the side seams or simply slip it off.'],
      ['04 — Dispose', 'Roll it up, wrap it securely, and put it in a bin. Do not flush.'],
    ],
  },
  'period-care': {
    title: 'Period Care: Make Informed Choices',
    intro: 'Menstrual care is personal, and different people have different needs. Understanding product instructions and knowing when to seek professional advice can help you make informed decisions.',
    sections: [
      ['Choosing a product', 'Review the intended use, manufacturer’s instructions, available sizes, stated features and disposal guidance.'],
      ['Understanding product information', 'If you have questions about materials or specifications, consult the packaging or contact the manufacturer or seller.'],
      ['Menstrual hygiene', 'Follow the product instructions and maintain appropriate personal hygiene. Seek qualified healthcare advice if you have concerns.'],
      ['Responsible disposal', 'Follow the disposal instructions provided with your product. Do not flush disposable sanitary products down the toilet.'],
    ],
  },
  'postpartum-care': {
    title: 'Postpartum Care & Personal Care Choices',
    intro: 'Dreams period panties are designed to support women through periods and postpartum care. Personal recovery needs differ, so follow the advice of your maternity-care professional.',
    sections: [
      ['Consider your individual needs', 'Think about intended use, manufacturer’s instructions, fit, comfort and your recovery needs.'],
      ['Designed with care', 'Dreams are designed to support women through periods and postpartum care with a soft, secure high-waist fit. Choose the size that feels right for you.'],
      ['Seek professional advice', 'Contact your healthcare provider if you are uncertain about products for recovery or experience concerning symptoms.'],
    ],
  },
  delivery: {
    title: 'Delivery Information',
    intro: 'Delivery is available across Kenya and normally takes 1–2 business days. The delivery fee is included in the total shown before M-Pesa payment.',
    sections: [
      ['Nairobi CBD', 'Delivery is free within Nairobi CBD.'],
      ['Other Nairobi areas', 'Delivery costs KSh 300 in Westlands, Dagoretti, Lang’ata, Embakasi, Kasarani, Starehe, Makadara, Kamukunji, Njiru and Kibra.'],
      ['Nairobi Metropolitan', 'Delivery costs KSh 350 in Kiambu (Ruiru, Kikuyu, Thika, Limuru, Juja, Kiambu town, Karuri, Ruaka, Kahawa and Githunguri); Kajiado (Ngong, Kitengela, Ongata Rongai, Kiserian, Kajiado town and Bissil); Machakos (Athi River, Mlolongo, Syokimau, Machakos town and Kangundo-Tala); and Murang’a (Kenol, Kabati, Kandara and Gatanga).'],
      ['Other parts of Kenya', 'Delivery costs KSh 400 in all other counties.'],
      ['Delivery time', 'Orders are expected to arrive within 1–2 business days.'],
      ['Need an update?', 'Contact customer support with your order number if you have a question about delivery.'],
    ],
  },
  returns: {
    title: 'Returns, Exchanges & Refunds',
    intro: 'We want customers to receive the products they ordered in the expected condition. Contact customer support promptly if your order is incorrect, incomplete, damaged or defective.',
    sections: [
      ['Incorrect or incomplete orders', 'Contact customer support with your order number and a description of the issue. Our team will review and explain the available resolution.'],
      ['Damaged or defective products', 'Please contact us as soon as reasonably possible and include your order number and relevant details.'],
      ['Hygiene-related restrictions', 'Opened or used personal hygiene products may be subject to restrictions. These restrictions do not exclude rights under applicable consumer-protection requirements.'],
      ['Refunds and exchanges', 'Any approved refund or exchange will be explained by the team and is subject to product availability and applicable law.'],
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    intro: 'Dreams Sanitary Care Company respects the privacy of customers and website visitors. This policy describes how information submitted through orders, enquiry forms, Live Support chats, newsletter signups and promotional offer forms is used, and how website usage is measured.',
    sections: [
      ['Information we collect', 'Depending on how you use this website, we may collect your name, contact details, M-Pesa phone number, delivery zone and address details, recipient details, delivery instructions, order details, payment reference and receipt, newsletter or promotion email address and optional phone number, marketing consent, and information submitted through enquiry forms or Live Support chats.'],
      ['How we use information', 'We use relevant information to process orders and payments, verify M-Pesa transactions, send payment updates, respond to enquiries, provide customer support, manage newsletter subscriptions and promotional offers, send marketing updates where you have consented, coordinate delivery arrangements, and meet applicable legal obligations.'],
      ['Live Support chats', 'If you start a Live Support chat, your name, optional email address and messages are stored in the support database so the Dreams team can reply in the Live Support inbox. New chat messages are also sent to the configured support email address so the team can be notified. Live Support chats are separate from WhatsApp conversations.'],
      ['Payment information', 'M-Pesa payments are processed by MegaPay. This website does not collect or store your M-Pesa PIN or payment card credentials.'],
      ['Website analytics', 'We use Google Analytics 4 to measure website visits and page views, understand how visitors use the site, and improve it. Google may use cookies or similar technologies to collect usage and device information, such as pages viewed and interactions. We do not intentionally send order, contact-form, newsletter or promotion signup details to Google Analytics. Google processes analytics data on our behalf under its terms and privacy policy.'],
      ['Sharing and security', 'Information may be shared with MegaPay and email service providers when needed to process or verify a payment, respond to you or fulfil an order. Website usage data is shared with Google Analytics for measurement. We take reasonable measures to protect submitted information.'],
      ['Your choices', 'You may contact us to unsubscribe from marketing emails or ask about access to or correction of your personal information, subject to applicable law. You can also use Google’s browser add-on to opt out of Google Analytics. Have this policy and any consent requirements reviewed against actual business practices and applicable data-protection requirements before launch.'],
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    intro: 'These terms govern the use of the Dreams Period Panties website and online M-Pesa payments. Final terms should be reviewed and approved by the business.',
    sections: [
      ['Product information', 'We aim to provide accurate product descriptions, images, prices and availability. Product prices are shown in Kenyan shillings.'],
      ['Pricing and orders', 'Checkout calculates any eligible 7% first-order discount automatically and the M-Pesa prompt shows the final total, including delivery, for review before payment approval. The first-order offer is limited to one order per registered email address or phone number. An order is marked paid only after MegaPay confirms the transaction.'],
      ['Delivery and returns', 'Delivery, returns, exchanges and refunds are handled according to the information on this website and applicable law.'],
      ['Privacy', 'Personal information submitted through this website is handled in accordance with the Privacy Policy.'],
      ['Contact', 'For questions about these terms, use the contact form and the Dreams team will respond.'],
    ],
  },
};
