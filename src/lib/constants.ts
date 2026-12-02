import type { PaymentSettings, WebSettings } from "./types";

export const WEB_SETTINGS: WebSettings = {
  logo: "/stl-wear-brand-logo.png",
  footerLogo: "/stl-wear-brand-logo-light.png",
  adminLogo: "/stl-wear-brand-logo.png",
  favicon: "/stl-wear-icon.svg",
  siteName: "STL WEAR",
};

export const PAYMENT_SETTINGS: PaymentSettings = {
  bkashEnabled: true,
  bkashDiscountEnabled: true,
  bkashDiscountType: "percentage",
  bkashDiscountValue: 10,
  bkashMaxDiscountAmount: 0,
  bkashDiscountAllTime: true,
  bkashDiscountStartDate: null,
  bkashDiscountEndDate: null,
  bkashNumber: "01944576159",
  bkashQrCode: "",
  codEnabled: true,
  freeDeliveryEnabled: true,
  freeDeliveryMinAmount: 5000,
  deliveryChargeDhakaCity: 70,
  deliveryChargeDhakaSub: 100,
  deliveryChargeOutside: 130,
  orderNotificationEmail: "sahadat.info01@gmail.com",
};

export const FOOTER_SETTINGS = {
  aboutTitle: "About STL WEAR",
  aboutDescription:
    "Founded in 2021, STL WEAR is a premium T-shirt brand dedicated to redefining everyday style through quality, comfort, and contemporary design.\nToday, we are proud to be one of Bangladesh’s leading providers of premium drop-shoulder and custom T-shirts.\nWe carefully combine premium fabrics, modern fits, and thoughtful craftsmanship to create pieces made for comfort and lasting style.\nFrom everyday essentials to personalized creations, every STL WEAR T-shirt is designed to reflect individuality and confidence.\nOur commitment is simple—to deliver exceptional quality, refined design, and an experience our customers can trust.\nAt STL WEAR, we believe a great T-shirt is more than just clothing.",
  quickLinksTitle: "Quick Links",
  facebookUrl: "https://www.facebook.com/md.sahadat2.0",
  instagramUrl: "https://www.instagram.com/stlsahadat/",
  tiktokUrl: "",
  supportTitle: "Support Box",
  whatsappNumber: "+8801944576159",
  whatsappMessage: "Hello! I would like to know more.",
  liveChatText: "Live Chat",
  supportLinks: [
    { label: "Track Order", href: "/track-order" },
    { label: "My Account", href: "/account" },
    { label: "Return & Exchange", href: "/return-exchange" },
    { label: "Shipping Policy", href: "/shipping-policy" },
    { label: "Size Guide", href: "/size" },
    { label: "Terms & Condition", href: "/terms" },
  ],
  contactTitle: "Contact Us",
  address: "Barura Bazar, Cumilla,\nChattogram.",
  phones: ["01944576159"],
  email: "sahadat.info01@gmail.com",
  copyrightText: "STL WEAR. All rights reserved.",
};

export const ABOUT_CONTENT = {
  title: "About STL WEAR",
  heroImage:
    "https://pub-635ad572cb6242e8ad2fadce14424873.r2.dev/uploads/1789209368110-428212573-closing_sticker.png",
  heroTitle: "About STL WEAR",
  storyTitle: "Our Story",
  storyText:
    "<p>Founded in 2021, STL WEAR is a premium T-shirt brand dedicated to redefining everyday style through quality, comfort, and contemporary design. Today, we are proud to be one of Bangladesh’s leading providers of premium drop-shoulder and custom T-shirts. We carefully combine premium fabrics, modern fits, and thoughtful craftsmanship to create pieces made for comfort and lasting style. From everyday essentials to personalized creations, every STL WEAR T-shirt is designed to reflect individuality and confidence. Our commitment is simple—to deliver exceptional quality, refined design, and an experience our customers can trust. At STL WEAR, we believe a great T-shirt is more than just clothing.</p>",
  missionTitle: "Our Mission",
  missionText:
    "<p>We are working towards becoming the <strong>No. 1 T-shirt brand in Bangladesh</strong>, while providing the country’s finest <strong>drop-shoulder T-shirts</strong> with a strong focus on quality, style, and customer satisfaction.</p>",
  qualityTitle: "Quality Promise",
  qualityText:
    "<p>We never compromise on quality. Every product is crafted with a focus on <strong>perfect sizing, flawless stitching, and premium-quality fabrics</strong> to ensure the best possible experience for our customers.</p>",
  featureCards: [
    {
      title: "Sustainability",
      description:
        "We use organic materials and eco-friendly packaging to minimize our environmental impact.",
    },
    {
      title: "Ethical Production",
      description:
        "All our products are made in facilities that ensure fair wages and safe working conditions.",
    },
  ],
};

export const CONTACT_CONTENT = {
  title: "Contact Us",
  subtitle:
    "We're here to help and answer any questions you might have. We look forward to hearing from you.",
  callTitle: "Call Us",
  callAvailability: "Sat-Fri ,24/7",
  phones: ["01944576159"],
  visitTitle: "Visit Us",
  addressLines: ["Barura Bazar, Cumilla,", "Chattogram."],
  hoursTitle: "Business Hours",
  hoursLines: ["Saturday - Friday", "24/7", "Bangladesh Time"],
};

export const SIZE_GUIDE_CONTENT = {
  title: "Size Guide",
  dropShoulderTitle: "1. Drop Shoulder Size Measurement",
  dropShoulderSizes: [
    { size: "M", chest: 41, length: 26 },
    { size: "L", chest: 43, length: 27 },
    { size: "XL", chest: 45, length: 28 },
  ],
  halfSleeveTitle: "2. Half Sleeve Size Measurement",
  halfSleeveSizes: [
    { size: "M", chest: 38, length: 27 },
    { size: "L", chest: 40, length: 28 },
    { size: "XL", chest: 42, length: 29 },
    { size: "XXL", chest: 44, length: 30 },
    { size: "3XL", chest: 46, length: 31 },
  ],
};

export const RETURN_EXCHANGE_CONTENT = {
  title: "Return & Exchange Policy",
  returnPolicyText: `STL WEAR aims to provide products that meet our quality standards. If you receive a product that is damaged, defective, incorrect, or materially different from what you ordered, please contact STL WEAR within 48 hours of receiving the product.

For a return or exchange request:

- The product must be unused and unworn.
- Original tags, packaging, and accessories should be intact.
- The customer may be required to provide clear photos or videos of the issue.
- Products will be inspected by the STL WEAR team before approval.
- Return or exchange approval is subject to STL WEAR's quality assessment.

Products may not be eligible for return or exchange if the issue is caused by misuse, washing, improper care, alteration, physical damage after delivery, or normal wear and tear.`,
  exchangePoints: [
    "To exchange a product, it must be in its original, unused condition with the manufacturing seal intact.",
    "The desired exchangeable item must be available in our current stock.",
    "Our customer service team is available to assist you in checking product availability and guiding you through the exchange.",
    "The customer will be responsible for paying all applicable delivery and exchange charges for the exchange.",
  ],
};

export const SHIPPING_POLICY_CONTENT = {
  title: "Shipping Policy",
  deliveryMethods:
    "ঢাকার(Dhaka City) মধ্যে Cash On Delivery। আর ঢাকা এর বাইরে শুধুমাত্র ডেলিভারি চার্জ অ্যাডভান্স করতে হবে। যে সকল জায়গাতে হোম ডেলিভারি হয় সেগুলো Pathao/Steadfast কুরিয়ার সার্ভিসের মাধ্যমে হোম ডেলভারি করা হবে। যে সকল জায়গা গুলো তে Home Delivery সম্ভব না, সেগুলো তে সুন্দরবন কুরিয়ার সার্ভিসের মাধ্যমে পাঠানো হবে।",
  courierDisclaimer:
    "যেহেতু কুরিয়ার একটি 3rd Party কোম্পানি তাই ডেলিভারি অনেক টা তাদের উপর নির্ভর করে।",
  timeframeTitle: "ডেলিভারি সময়সীমা",
  timeframeText:
    "আমরা ঢাকার মধ্যে ২/৩ দিন ও ঢাকার বাইরে ৩/৪ দিন সময় নেই, কিন্ত কুরিয়ারের অভ্যন্তরীণ সমস্যা সহ নানা কারণে হঠাৎ একটু দেরী হয়ে যায় যা সম্পূর্ণ অনিচ্ছাকৃত। আশা করি সময় দিয়ে সাহায্য করবেন।",
  advancePaymentText:
    "৩০০০ টাকার বা ৫টি বা তার বেশি প্রোডাক্টের যে কোনো অর্ডার এ ১৫% টাকা অগ্রিম প্রদান করতে হবে।",
};

export const TERMS_CONTENT = {
  title: "Terms and Conditions",
  lastUpdated: "Last Updated: September 2026",
  termsHeading: "আমাদের Terms and Condition সমূহ:",
  fullDocument: `Terms & Conditions

Last Updated: September 2026

Welcome to STL WEAR. By accessing or using our website, placing an order, or purchasing any product from STL WEAR, you agree to be bound by the following Terms & Conditions. Please read these terms carefully before using our website or placing an order.

1. About STL WEAR

STL WEAR is a Bangladesh-based premium apparel brand specializing in T-shirts, drop-shoulder T-shirts, custom T-shirts, and other fashion products.

We reserve the right to update, modify, or change these Terms & Conditions at any time. Any changes will become effective once they are published on this website. Your continued use of our website after such changes constitutes your acceptance of the updated terms.

2. Product Information

We make every effort to ensure that product descriptions, images, colors, sizes, measurements, and other information displayed on our website are accurate.

However, slight variations may occur due to:

- Screen and device settings
- Lighting and photography conditions
- Manufacturing and fabric characteristics
- Minor measurement variations

Such minor differences will not be considered a product defect.

STL WEAR also reserves the right to modify product specifications, availability, pricing, colors, designs, and collections without prior notice.

3. Product Availability

All products are subject to availability.

In case a product becomes unavailable after an order has been placed, STL WEAR may contact the customer to offer an alternative product, adjust the order, or cancel the unavailable item and process the applicable refund.

4. Placing an Order

When you place an order through our website, you are making a request to purchase the selected products.

After receiving your order, STL WEAR may contact you by phone, SMS, email, or other available communication methods to verify the order.

An order may be cancelled or rejected if:

- The provided customer information is incorrect or incomplete
- The product is unavailable
- The order appears fraudulent or suspicious
- There is an incorrect product price or technical error
- The customer has a history of refusing or intentionally returning orders
- STL WEAR is unable to verify the order

5. Pricing & Payment

All product prices displayed on the website are in Bangladeshi Taka (BDT), unless otherwise stated.

STL WEAR may offer different payment methods, including Cash on Delivery (COD), mobile financial services, online payment, bank transfer, or other payment options available on the website.

Prices, discounts, promotional offers, and payment methods may be changed or withdrawn at any time without prior notice.

Only one promotional offer or discount may be applicable to an order unless otherwise stated by STL WEAR.

6. Order Cancellation & Modification

Customers may request cancellation or modification of an order before the order is processed or shipped.

Once an order has been processed, customized, or handed over to the courier, cancellation or modification may no longer be possible.

For prepaid orders, approved refunds will be processed through the applicable payment channel within a reasonable timeframe.

7. Custom & Personalized Orders

If you place an order for a custom or personalized product, you are responsible for verifying all details before confirming the order, including:

- Design files
- Text and spelling
- Images or logos
- Color preferences
- Size and quantity
- Other customization instructions

Once a custom order has been confirmed and production has started, it generally cannot be cancelled, modified, returned, or exchanged due to change of mind.

STL WEAR will not be responsible for errors caused by incorrect information, artwork, spelling, images, or instructions provided by the customer.

If STL WEAR produces a custom product incorrectly due to an error on our part, the customer may be eligible for replacement or another appropriate resolution after review by our team.

8. Intellectual Property & Customer Content

All STL WEAR-owned content, including but not limited to logos, brand names, product photographs, graphics, website designs, text, illustrations, and original designs, is protected by applicable intellectual property laws.

You may not copy, reproduce, modify, distribute, sell, publish, or commercially use STL WEAR's content without prior written permission.

For custom orders, customers confirm that they have the necessary rights or permission to use any logo, artwork, photograph, text, or other material submitted to STL WEAR.

Customers are responsible for ensuring that submitted content does not infringe any copyright, trademark, privacy, or other legal rights of any third party.

9. Delivery

STL WEAR delivers products through third-party courier and delivery partners.

Estimated delivery times may vary depending on:

- Delivery location
- Courier availability
- Weather or natural conditions
- Public holidays
- Unexpected logistical issues
- Customer availability

STL WEAR will make reasonable efforts to dispatch and deliver orders within the estimated timeframe but cannot guarantee delivery times controlled by third-party courier services.

Customers are responsible for providing a correct and complete delivery address and contact number.

10. Failed Delivery & Unreceived Orders

If a customer refuses to receive an order, provides an incorrect address or phone number, remains unavailable after repeated delivery attempts, or otherwise causes a delivery failure, STL WEAR may charge applicable delivery or return-to-origin costs.

Repeated refusal of COD orders may result in restrictions on future COD purchases.

11. Return & Exchange Policy

STL WEAR aims to provide products that meet our quality standards. If you receive a product that is damaged, defective, incorrect, or materially different from what you ordered, please contact STL WEAR within 48 hours of receiving the product.

For a return or exchange request:

- The product must be unused and unworn.
- Original tags, packaging, and accessories should be intact.
- The customer may be required to provide clear photos or videos of the issue.
- Products will be inspected by the STL WEAR team before approval.
- Return or exchange approval is subject to STL WEAR's quality assessment.

Products may not be eligible for return or exchange if the issue is caused by misuse, washing, improper care, alteration, physical damage after delivery, or normal wear and tear.

12. Custom Products & Returns

Due to their personalized nature, custom-made products are generally not eligible for return, exchange, or refund due to change of mind, incorrect size selection, or customer-provided design errors.

However, if a custom product is incorrectly produced, damaged, or materially differs from the approved order due to an error by STL WEAR, we will review the issue and provide an appropriate solution.

13. Refund Policy

Where a refund is approved, the refund amount and processing method will depend on the nature of the order and the original payment method.

Delivery charges, COD charges, or other non-refundable service charges may not be refundable unless the issue occurred due to an error attributable to STL WEAR.

Refund processing time may vary depending on the payment provider or financial institution.

14. Product Care

Customers are responsible for following the recommended washing, drying, ironing, and care instructions provided with the product.

STL WEAR will not be responsible for damage caused by improper washing, excessive heat, bleaching, chemical exposure, ironing directly over prints, or failure to follow product-care instructions.

15. Promotions & Discounts

STL WEAR may offer promotional campaigns, discount codes, bundle offers, free delivery, or other special offers from time to time.

Unless specifically stated:

- Promotions cannot be combined.
- Promotional offers cannot be exchanged for cash.
- Discount codes must be used within their stated validity period.
- STL WEAR reserves the right to modify, suspend, or terminate a promotion at any time.

16. Website Use

You agree to use the STL WEAR website only for lawful purposes.

You must not:

- Attempt to gain unauthorized access to our website or systems
- Upload harmful or malicious software
- Use the website for fraudulent activities
- Copy or misuse website content
- Interfere with the operation or security of the website
- Submit false, misleading, or fraudulent information

STL WEAR reserves the right to restrict or terminate access to users who violate these terms.

17. Fraud Prevention

STL WEAR reserves the right to verify suspicious orders or transactions.

An order may be considered suspicious or fraudulent if, for example:

- False or invalid contact information is provided
- A customer repeatedly refuses delivery
- Another person's payment or personal information is used without authorization
- Multiple fraudulent orders are placed
- The customer attempts to misuse promotional offers
- Any other activity indicates potential fraud or abuse

STL WEAR may cancel such orders and take appropriate action where necessary.

18. Third-Party Services

STL WEAR may use third-party services such as payment gateways, courier companies, hosting providers, analytics services, and other service providers.

While we work with trusted partners, STL WEAR is not responsible for delays, interruptions, or technical issues caused by third-party services beyond our reasonable control.

19. Limitation of Liability

STL WEAR will make reasonable efforts to provide accurate product information and reliable services.

However, STL WEAR shall not be liable for losses arising from circumstances beyond our reasonable control, including courier delays, technical failures, natural disasters, government restrictions, payment gateway issues, or other unforeseen events.

20. Privacy

Your use of the STL WEAR website is also subject to our Privacy Policy.

By placing an order, you agree that STL WEAR may collect and use necessary information such as your name, phone number, email address, delivery address, and order details for order processing, delivery, customer service, and related business purposes.

21. Changes to Products & Policies

STL WEAR reserves the right to update, discontinue, replace, or modify any product, service, pricing, promotion, or website content at any time without prior notice.

We may also update these Terms & Conditions from time to time. The latest version published on this website will be considered the applicable version.

22. Governing Law

These Terms & Conditions shall be governed by and interpreted in accordance with the laws of Bangladesh.

Any dispute arising from or relating to these Terms & Conditions, products, orders, or services shall first be attempted to be resolved directly between the customer and STL WEAR.

If the dispute cannot be resolved amicably, it shall be subject to the jurisdiction of the competent courts of Bangladesh.

23. Contact Us

If you have any questions regarding these Terms & Conditions, orders, returns, exchanges, or other services, please contact STL WEAR through the contact information provided on our website.

STL WEAR
Email: sahadat.info01@gmail.com
Phone: 01944576159
Address: Barura Bazar, Cumilla, Chattogram.

By using the STL WEAR website and placing an order, you acknowledge that you have read, understood, and agreed to these Terms & Conditions.`,
  extraClauses: [
    "STL WEAR may use third-party services such as payment gateways, courier companies, hosting providers, analytics services, and other service providers. While we work with trusted partners, STL WEAR is not responsible for delays, interruptions, or technical issues caused by third-party services beyond our reasonable control.",
    "STL WEAR delivers products through third-party courier and delivery partners. Estimated delivery times may vary depending on delivery location, courier availability, weather or natural conditions, public holidays, unexpected logistical issues, and customer availability. Customers are responsible for providing a correct and complete delivery address and contact number.",
    "For orders above BDT 3,000, a minimum 15% advance payment is required to confirm the order.",
    "All of our products are exclusively designed and manufactured under our own management. Therefore, without our prior written permission, the reproduction, manufacturing, sale, distribution, or promotion of any product that copies or closely resembles our products is strictly prohibited.",
    "By placing an order, you agree that STL WEAR may collect and use necessary information such as your name, phone number, email address, delivery address, and order details for order processing, delivery, customer service, and related business purposes.",
    "All product prices displayed on the website are in Bangladeshi Taka (BDT), unless otherwise stated. Only one promotional offer or discount may be applicable to an order unless otherwise stated by STL WEAR.",
    "Customers must check the product carefully in front of the delivery rider before accepting the delivery. If there is any issue or complaint regarding the product, it must be reported immediately while the rider is present. Complaints will not be accepted after the delivery rider has left.",
    "For Cash on Delivery orders, if the customer wishes to return the product after receiving it, the applicable delivery/return charges must be paid by the customer.",
    "If you wish to exchange a product due to a size-related issue, you must notify us within 6 hours of receiving the product and send the product back to our address within 72 hours. Any exchange request or complaint made after the specified time limit will not be accepted under any circumstances.",
  ],
  feedbackHeading: "We value your feedback!",
  feedbackText:
    "We value your feedback! If you have any suggestions or recommendations that can help us improve our products and services, please feel free to share them with us.",
  feedbackEmail: "sahadat.info01@gmail.com",
};

export const BANGLADESH_LOCATIONS: Record<string, { districts: Record<string, string[]> }> = {
  Dhaka: {
    districts: {
      DhakaCity: ["Dhamrai", "Dohar", "Keraniganj", "Nawabganj", "Savar"],
      DhakaSub: ["Dhamrai", "Dohar", "Keraniganj", "Nawabganj", "Savar"],
      Faridpur: [
        "Alfadanga",
        "Bhanga",
        "Boalmari",
        "Charbhadrasan",
        "Faridpur Sadar",
        "Madhukhali",
        "Nagarkanda",
        "Sadarpur",
        "Saltha",
      ],
      Gazipur: ["Gazipur Sadar", "Kaliakair", "Kapasia", "Sreepur", "Kaliganj"],
      Gopalganj: ["Gopalganj Sadar", "Kashiani", "Kotalipara", "Muksudpur", "Tungipara"],
      Kishoreganj: [
        "Austagram",
        "Bajitpur",
        "Bhairab",
        "Hossainpur",
        "Itna",
        "Karimganj",
        "Katiadi",
        "Kishoreganj Sadar",
        "Kuliarchar",
        "Mithamain",
        "Nikli",
        "Pakundia",
        "Tarail",
      ],
      Madaripur: ["Madaripur Sadar", "Kalkini", "Rajoir", "Shibchar"],
      Manikganj: [
        "Daulatpur",
        "Ghior",
        "Harirampur",
        "Manikganj Sadar",
        "Saturia",
        "Shibalaya",
        "Singair",
      ],
      Munshiganj: ["Gazaria", "Lohajang", "Munshiganj Sadar", "Sirajdikhan", "Sreenagar", "Tongibari"],
      Narayanganj: ["Araihazar", "Bandar", "Narayanganj Sadar", "Rupganj", "Sonargaon"],
      Narsingdi: ["Belabo", "Monohardi", "Narsingdi Sadar", "Palash", "Raipura", "Shibpur"],
      Rajbari: ["Baliakandi", "Goalanda", "Pangsha", "Rajbari Sadar"],
      Shariatpur: ["Bhedarganj", "Damudya", "Gosairhat", "Naria", "Shariatpur Sadar", "Zanjira"],
      Tangail: [
        "Basail",
        "Bhuapur",
        "Delduar",
        "Ghatail",
        "Gopalpur",
        "Kalihati",
        "Madhupur",
        "Mirzapur",
        "Nagarpur",
        "Sakhipur",
        "Tangail Sadar",
      ],
    },
  },
  Chattogram: {
    districts: {
      Bandarban: ["Alikadam", "Bandarban Sadar", "Lama", "Naikhongchhari", "Rowangchhari", "Ruma", "Thanchi"],
      Brahmanbaria: ["Ashuganj", "Bancharampur", "Bijoynagar", "Brahmanbaria Sadar", "Kasba", "Nabinagar", "Nasirnagar", "Sarail"],
      Chandpur: ["Chandpur Sadar", "Faridganj", "Haimchar", "Haziganj", "Kachua", "Matlab North", "Matlab South", "Shahrasti"],
      Chattogram: ["Anwara", "Banshkhali", "Boalkhali", "Chandanaish", "Fatikchhari", "Hathazari", "Lohagara", "Mirsharai", "Patiya", "Rangunia", "Raozan", "Sandwip", "Satkania", "Sitakunda"],
      "Cox's Bazar": ["Chakaria", "Cox's Bazar Sadar", "Kutubdia", "Maheshkhali", "Pekua", "Ramu", "Teknaf", "Ukhia"],
      Cumilla: ["Barura", "Brahmanpara", "Burichang", "Comilla Sadar Dakshin", "Comilla Sadar", "Daudkandi", "Debidwar", "Homna", "Laksam", "Meghna", "Monohorgonj", "Muradnagar", "Nangalkot", "Titas"],
      Feni: ["Chhagalnaiya", "Daganbhuiyan", "Feni Sadar", "Fulgazi", "Parshuram", "Sonagazi"],
      Khagrachari: ["Dighinala", "Khagrachari Sadar", "Lakshmichhari", "Mahalchhari", "Manikchhari", "Matiranga", "Panchhari", "Ramgarh"],
      Lakshmipur: ["Lakshmipur Sadar", "Raipur", "Ramganj", "Ramgati", "Kamalnagar"],
      Noakhali: ["Begumganj", "Chatkhil", "Companiganj", "Hatiya", "Noakhali Sadar", "Senbagh", "Subarnachar"],
      Rangamati: ["Baghaichhari", "Barkal", "Kaptai", "Juraichhari", "Langadu", "Naniarchar", "Rajasthali", "Rangamati Sadar"],
    },
  },
  Khulna: {
    districts: {
      "Khulna District": ["Khulna Sadar", "Dumuria", "Phultala", "Paikgachha"],
      Jessore: ["Jessore Sadar", "Benapole", "Jhikargacha", "Sharsha"],
      Bagerhat: ["Bagerhat Sadar", "Mongla", "Rampal", "Fakirhat"],
      Satkhira: ["Satkhira Sadar", "Tala", "Debhata", "Kaliganj"],
      Kushtia: ["Kushtia Sadar", "Kumarkhali", "Mirpur"],
      Jhenidah: ["Jhenidah Sadar", "Kaliganj", "Harinakunda"],
    },
  },
  Rajshahi: {
    districts: {
      "Rajshahi District": ["Rajshahi Sadar", "Paba", "Durgapur", "Godagari"],
      Bogra: ["Bogra Sadar", "Sherpur", "Shibganj", "Dhunat"],
      Pabna: ["Pabna Sadar", "Ishwardi", "Chatmohar"],
      Natore: ["Natore Sadar", "Baraigram", "Lalpur"],
      Naogaon: ["Naogaon Sadar", "Raninagar", "Manda"],
    },
  },
  Barisal: {
    districts: {
      "Barisal District": ["Barisal Sadar", "Babuganj", "Banaripara", "Mehendiganj"],
      Pirojpur: ["Pirojpur Sadar", "Nazirpur", "Bhandaria"],
      Patuakhali: ["Patuakhali Sadar", "Galachipa", "Bauphal"],
      Bhola: ["Bhola Sadar", "Lalmohan", "Charfesson"],
    },
  },
  Sylhet: {
    districts: {
      "Sylhet District": ["Sylhet Sadar", "Beanibazar", "Golapganj", "Zakiganj"],
      Moulvibazar: ["Moulvibazar Sadar", "Sreemangal", "Kulaura"],
      Habiganj: ["Habiganj Sadar", "Madhabpur", "Bahubal"],
      Sunamganj: ["Sunamganj Sadar", "Tahirpur", "Chhatak"],
    },
  },
  Rangpur: {
    districts: {
      "Rangpur District": ["Rangpur Sadar", "Badarganj", "Gangachara"],
      Dinajpur: ["Dinajpur Sadar", "Birganj", "Parbatipur"],
      Thakurgaon: ["Thakurgaon Sadar", "Baliadangi", "Haripur"],
      Kurigram: ["Kurigram Sadar", "Nageshwari", "Chilmari"],
      Panchagarh: ["Panchagarh Sadar", "Tetulia", "Debiganj"],
      Gaibandha: ["Gaibandha Sadar", "Sundarganj", "Palashbari"],
      Lalmonirhat: ["Lalmonirhat Sadar", "Patgram", "Kaliganj"],
    },
  },
  Mymensingh: {
    districts: {
      "Mymensingh District": ["Mymensingh Sadar", "Trishal", "Bhaluka"],
      Jamalpur: ["Jamalpur Sadar", "Dewanganj", "Melandaha"],
      Sherpur: ["Sherpur Sadar", "Nalitabari", "Jhenaigati"],
      Netrokona: ["Netrokona Sadar", "Purbadhala", "Mohanganj"],
    },
  },
};
