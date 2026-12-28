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
      { town: 'Nairobi', outlets: [['Tushop Online', 'Supermarket']] },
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
    slug: 'then-comes-dreams-disposable-period-panties',
    title: 'Then Comes Dreams Disposable Period Panties',
    category: 'A personal period-care story',
    description: 'A personal reflection on the small routines and worries that can come with a period—and finding a disposable option that feels simpler.',
    cardImage: '/Blog_images/b.jpg',
    heroImage: '/Blog_images/b.jpg',
    heroAlt: 'A woman smiling as she sits comfortably on her bed',
    readingTime: '4 min read',
    intro: [
      'Let’s talk about the thing we all pretend is no big deal while quietly planning our entire week around it: your period.',
      'I want to tell you about the moment I stopped treating it like an emergency and started treating it like a Tuesday.',
    ],
    sections: [
      {
        heading: 'The old routine (you know it well)',
        paragraphs: [
          'Day one arrives, usually uninvited and at the worst possible time. Suddenly you’re running through the mental checklist: Do I have a pad in my bag? Is it the right absorbency? Is the white skirt a mistake? How long until I can get to a bathroom?',
          'You sit a little stiffer. You check behind you when you stand up. You sleep on a towel, curled in the exact position you’ve learned to trust, and wake at 3 a.m. with a quiet dread. We’ve normalised that low-level stress so completely that we don’t even call it stress anymore. We just call it “that time of the month.”',
          'I did that for years. I thought it was simply the price of having a cycle.',
        ],
      },
      {
        heading: 'Then comes Dreams period panties…',
        paragraphs: [
          'I was skeptical at first. Underwear that is also a period product sounded like one of those things people rave about online and never mention again after two weeks.',
          'Then, on a slow Saturday with nowhere to be—and after a night of heavy bleeding—the period panty came to my rescue. No wings to realign. No shifting or bunching. No adjusting every twenty minutes. You step into them like regular underwear; when you’re done, take them off and put them in the bin. No washing, soaking or stained laundry waiting for you.',
        ],
        image: '/Blog_images/4.jpeg',
        imageAlt: 'Dreams L/XL disposable period panties pack beside someone resting in bed',
      },
      {
        heading: 'Why they became my go-to',
        paragraphs: ['For me, the difference was less fuss and one less thing to plan around. Here are the moments when I especially appreciated them:'],
        items: [
          { title: 'They feel familiar.', body: 'Soft, close-fitting and familiar, they feel more like underwear than another thing to manage. I pull them on and carry on with my day.' },
          { title: 'No laundry drama.', body: 'Reusable options need rinsing and washing. Sometimes you simply don’t have the energy, water or privacy. With a disposable pair, there’s no laundry step afterwards.' },
          { title: 'Easy to pack for plans.', body: 'Commutes, long meetings, travel days, weddings or a weekend away: packing a few spare pairs can make the day feel simpler, without needing a wet bag or somewhere to wash them.' },
          { title: 'A more settled bedtime.', body: 'On nights when I want extra reassurance, wearing a pair under my pyjamas helps me feel more at ease and sleep without constantly checking.' },
          { title: 'More room to enjoy the day.', body: 'When I feel less preoccupied with leaks, it’s easier to get dressed, say yes to plans and take up all the space I deserve.' },
        ],
      },
      {
        heading: 'A few honest tips',
        paragraphs: ['A comfortable routine starts with choosing a fit and following the directions on the product pack. Here are a few things I keep in mind:'],
        items: [
          { title: 'Check your size.', body: 'Use the Dreams size guide and product-pack guidance to help choose a comfortable fit.' },
          { title: 'Follow the wear guidance.', body: 'Change when you need to and follow the manufacturer’s instructions; don’t extend wear time just because the fit feels comfortable.' },
          { title: 'Keep a spare nearby.', body: 'One pair in your handbag, desk drawer or overnight bag can be reassuring when your period arrives unexpectedly.' },
          { title: 'Plan for bedtime.', body: 'If you find them comfortable, keep a pair within reach for nights when you want to use them.' },
          { title: 'Wrap and bin properly.', body: 'Roll up and dispose of used panties in a bin. Never flush them down the toilet.' },
        ],
      },
      {
        heading: 'Who might find them useful?',
        paragraphs: ['Everyone’s body and flow are different, and the right product is the one that works for you. Disposable period panties may suit you if you:'],
        items: [
          'Don’t enjoy the feel of pads.',
          'Prefer not to use an internally worn product.',
          'Want an underwear-style option for sleep.',
          'Travel often or spend long days away from home.',
          'Would like one less thing to think about.',
        ],
      },
      {
        heading: 'A little more ease, on your own terms',
        paragraphs: [
          'If your flow is very heavy, you have concerns about your cycle, or something feels unusual, talk with a qualified healthcare professional. Your comfort and health come first.',
          'Getting your period is normal, and it doesn’t have to mean a week of tension and logistics. It can be a week where you reach for something comfortable, wrap yourself in a blanket, make tea and let your body do what it does—without the constant background hum of worry.',
          'That’s what Dreams period panties gave me: a little peace on days I used to dread. If you’re curious, try a pair on a quiet weekend and see how it feels. Every experience is personal; follow the product instructions and choose what works for you.',
        ],
      },
    ],
    cta: {
      title: 'Find Dreams near you',
      copy: 'Dreams disposable period panties are available in S/M, M/L and L/XL. Shop on our website, search for Dreams on Jumia, or find a listed stockist. Check availability before visiting, or message us and we’ll help you look.',
    },
  },
  {
    slug: 'how-to-choose-period-panties',
    title: 'How to Choose Period Panties',
    category: 'Choosing a product',
    description: 'Learn how to choose disposable period panties by comparing fit, sizing, pack quantity, product instructions and disposal.',
    sections: [
      ['Start with the product information', 'Check whether the product is disposable or reusable, how many pieces are included, and what the manufacturer says it is designed for. Dreams packs contain 10 individually sealed disposable period panties.'],
      ['Choose a size using measurements', 'Compare your hip measurement and UK dress size with the Dreams size guide rather than relying on a size label alone. The chart is indicative; if you are between sizes, choose the larger size for comfort and coverage.'],
      ['Compare the details that matter to you', 'Review the fit, pack contents, price and product instructions before ordering. Ask the seller to clarify any feature or claim that is not clear on the product page or packaging.'],
      ['Plan where and how to buy', 'You can order Dreams period panties online in Kenya or check the Where to Buy page for listed retailers. Stock can change, so contact the team to confirm availability before travelling to a shop.'],
      ['Read the instructions before use', 'Follow the manufacturer’s directions for wearing, removal and disposal. Dispose of used disposable sanitary products in a bin; do not flush them.'],
    ],
  },
  {
    slug: 'period-panties-kenya',
    title: 'Period Panties in Kenya: Prices, Sizes & Where to Buy',
    category: 'Buying guide',
    description: 'Compare disposable period panties and period underwear in Kenya, including sizes, pack-of-10 prices from KSh 750, Nairobi stockists and online delivery.',
    sections: [
      ['Know what you are comparing', 'Period underwear and sanitary panties are terms sellers may use for underwear-shaped menstrual products. Check whether each product is disposable or reusable, its intended use, pack quantity and instructions. Dreams period panties are disposable; each pack contains 10 individually sealed panties.'],
      ['Compare Dreams sizes and prices', 'Dreams lists S/M at KSh 750 per pack and M/L and L/XL at KSh 800 per pack. Check the product pages for the current price and included pack details before ordering.'],
      ['Use the size guide', 'Compare the indicative hip measurements and UK dress-size ranges for S/M, M/L and L/XL. The chart has overlapping ranges; if you are between sizes, the site recommends choosing the larger size for comfort and coverage.'],
      ['Check delivery before you pay', 'Dreams delivers across Kenya. Delivery fees depend on the selected zone and are shown in checkout before payment, so review the full total before approving the M-Pesa prompt.'],
      ['Find period panties in Nairobi and across Kenya', 'Order directly from the Dreams online shop or search the Where to Buy directory by town, county or outlet. It lists retailers in Nairobi and other counties; retailer stock can change, so confirm availability before making a special trip.'],
      ['Wholesale and distributor enquiries', 'Retailers and distributors in Kenya and East Africa can contact Dreams about current supply, pricing and delivery. Wholesale cartons contain 24 packs; confirm current terms with the team.'],
      ['Choose based on reliable information', 'Read the manufacturer’s product instructions and compare features that matter to your routine. For questions about personal or postpartum suitability, ask a qualified healthcare professional.'],
    ],
  },
  {
    slug: 'disposable-period-panties-vs-other-period-products',
    title: 'Disposable Period Panties vs Pads: What to Compare',
    category: 'Period care',
    description: 'Compare disposable period panties with pads and reusable period underwear by fit, intended use, product instructions and disposal.',
    sections: [
      ['Compare disposable panties and pads', 'Pads are worn externally and attach to underwear; period panties are worn like underwear. Disposable and reusable designs have different instructions. Compare the product label, stated intended use, pack contents and disposal or care directions rather than assuming products perform the same way.'],
      ['Consider other menstrual products', 'Tampons and menstrual cups are used internally and have their own wear, removal and care instructions. Review the manufacturer’s directions for every product you consider.'],
      ['Think about fit and routine', 'Consider the fit you prefer, the instructions you are comfortable following and the products that suit your day-to-day routine. Personal needs differ, so no single menstrual product is right for everyone.'],
      ['Check product details, not assumptions', 'Compare the stated size, pack contents, intended use and manufacturer instructions. For Dreams, each pack contains 10 individually sealed disposable panties, with S/M, M/L and L/XL options listed on the shop.'],
      ['Consider care and disposal', 'Reusable products need cleaning and storage according to their instructions. For disposable products, follow the package directions and local waste guidance; do not flush sanitary products down the toilet.'],
      ['Ask for advice when needed', 'If you are choosing a product for postpartum recovery or have questions about what is suitable for you, follow the advice of your maternity-care professional.'],
    ],
  },
  {
    slug: 'postpartum-hygiene-products',
    title: 'Postpartum Disposable Underwear in Kenya: What to Know',
    category: 'Postpartum care',
    description: 'What to check when choosing disposable postpartum underwear in Kenya, including product labelling, sizing, disposal and when to ask your care team.',
    sections: [
      ['Start with your maternity-care professional', 'Postpartum recovery and bleeding differ from person to person. Ask your midwife, doctor or maternity-care team which products are appropriate for your circumstances, and follow their advice if your needs change.'],
      ['Check the product’s stated use', 'Read the packaging and product page to understand what a product is designed for. Dreams disposable period panties are described for periods and postpartum care, but that does not make them a substitute for individual medical advice.'],
      ['Choose a fit that feels comfortable', 'Review the available size information and product details before ordering. Dreams lists S/M, M/L and L/XL with indicative hip and UK dress-size ranges; contact the team if you need help interpreting the guide.'],
      ['Understand use and disposal', 'Follow the manufacturer’s directions for wearing, removal and disposal. Dreams panties are disposable; do not flush used sanitary products.'],
      ['Know where to get help', 'For questions about product orders, sizes or delivery in Kenya, contact Dreams customer care. For health concerns or advice about your recovery, contact a qualified healthcare professional.'],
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
    title: 'Period Panty Size Guide: S/M, M/L and L/XL',
    category: 'Sizing',
    description: 'Use the Dreams period panty size guide to compare S/M, M/L and L/XL using indicative hip and UK dress-size ranges.',
    sections: [
      ['Start with measurements', 'Use a flexible tape measure around the fullest part of your hips and keep it level. Compare that measurement with the indicative Dreams hip guide as well as the listed UK dress-size range rather than relying on a size label alone.'],
      ['Compare the listed options', 'The Dreams guide lists S/M, M/L and L/XL. The hip ranges overlap, so use the measurements as a guide and consider which fit you prefer. If you are between sizes, the site recommends choosing the larger size for comfort and coverage.'],
      ['Check the product page', 'Open the matching product page to confirm its listed size, pack contents and current price before ordering.'],
      ['Ask before ordering', 'If your measurement falls between ranges or you need help interpreting the chart, contact customer support before purchasing.'],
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
