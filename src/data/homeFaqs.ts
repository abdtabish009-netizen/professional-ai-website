export interface HomeFaqItem {
  id: string;
  question: string;
  answer: string;
  questionUr: string;
  answerUr: string;
}

/**
 * Single source of truth for the homepage FAQ section and FAQPage JSON-LD schema.
 * Keeping both generated from this array guarantees the visible text and schema match exactly.
 */
export const HOME_FAQS: HomeFaqItem[] = [
  {
    id: 'what-is-geomembrane',
    question: 'What is a geomembrane?',
    answer:
      'A geomembrane is a low-permeability synthetic liner sheet—commonly made from HDPE, LLDPE, or PVC—used to stop water seepage and isolate liquids in ponds, canals, reservoirs, concrete tanks, and industrial containment lagoons.',
    questionUr: 'جیومیمبرین (Geomembrane) کیا ہوتی ہے؟',
    answerUr:
      'جیومیمبرین ایک مضبوط واٹر پروف پولی مر شیٹ ہے (HDPE، LLDPE یا PVC) جو تالابوں، نہروں، کھالوں، پانی کے ٹینکوں اور گندے پانی کے حوضوں میں پانی کو زمین میں جذب ہونے اور رسنے سے روکتی ہے۔',
  },
  {
    id: 'best-liner-farm-pond',
    question: 'Which liner is best for a farm pond or orchard water reservoir?',
    answer:
      'UV-stabilized HDPE geomembrane is the standard choice for exposed agricultural ponds, citrus orchard reservoirs, fish farms, and solar-pumped storage basins in Pakistan. Where subgrades are softer or uneven, LLDPE geomembrane offers added flexibility.',
    questionUr: 'زرعی تالاب یا باغ کے پانی کے ذخیرے کے لیے کون سی شیٹ بہتر ہے؟',
    answerUr:
      'کھلے زرعی تالابوں، باغات، مچھلی فارم اور سولر ٹیوب ویل کے تالابوں کے لیے UV سے محفوظ HDPE جیومیمبرین بہترین انتخاب ہے۔ اگر زمین نرم یا ناہموار ہو تو زیادہ لچک کے لیے LLDPE شیٹ استعمال کی جاتی ہے۔',
  },
  {
    id: 'canal-khala-seepage',
    question: 'How does HDPE geomembrane prevent water loss in Pakistani canals and khalas?',
    answer:
      'HDPE geomembrane forms an impermeable polymeric barrier welded together with dual-track hot-wedge seams and anchored into perimeter trenches, stopping soil percolation and canal seepage across sandy and loamy farms.',
    questionUr: 'HDPE شیٹ نہروں اور کھالوں میں پانی کی سیپیج کیسے روکتی ہے؟',
    answerUr:
      'شیٹ کے پینلز کو ہاٹ ویج ویلڈنگ مشین سے جوڑ کر کناروں کو کھودی گئی اینکر خندق میں دبا دیا جاتا ہے، جس سے ریتیلی اور نرم زمین میں پانی کا ضیاع اور رساؤ رک جاتا ہے۔',
  },
  {
    id: 'seam-testing',
    question: 'How are geomembrane liner seams welded and tested?',
    answer:
      'Long field seams are joined using calibrated dual-track hot-wedge thermal welding machines, while corners, pipe boots, and Poly Lock concrete joints use extrusion fillet welding. Seams are verified with dual-track air-channel pressure checks and vacuum-box QA inspection before filling.',
    questionUr: 'لائنر کے جوڑ (Seams) کیسے لگائے اور چیک کیے جاتے ہیں؟',
    answerUr:
      'لمبے جوڑ ڈبل ٹریک ہاٹ ویج مشین سے اور کونوں یا پائپ کے جوڑ ایکسٹروژن ویلڈنگ سے لگائے جاتے ہیں۔ پانی بھرنے سے پہلے ایئر پریشر ٹیسٹ اور ویکیوم باکس کے ذریعے جوڑوں کی مضبوطی چیک کی جاتی ہے۔',
  },
  {
    id: 'material-differences',
    question: 'What is the difference between HDPE, LLDPE, and PVC geomembranes?',
    answer:
      'HDPE offers strong UV and chemical resistance for exposed reservoirs and effluent lagoons; LLDPE provides higher elongation and flexibility for uneven soils; and pliable PVC sheets are widely used for concrete water tanks, basements, and structural waterproofing.',
    questionUr: 'HDPE، LLDPE اور PVC جیومیمبرین میں کیا فرق ہے؟',
    answerUr:
      'HDPE دھوپ اور کیمیکل کے خلاف زیادہ مضبوط ہے (تالاب اور گندے پانی کے لیے)، LLDPE نرم زمین کے لیے زیادہ لچکدار ہے، اور PVC شیٹ کنکریٹ ٹینکوں، بیسمنٹس اور واٹر پروفنگ کے لیے موزوں ہوتی ہے۔',
  },
  {
    id: 'geotextile-role',
    question: 'Why is nonwoven geotextile installed beneath a geomembrane?',
    answer:
      'Needle-punched nonwoven geotextile acts as a protective cushion between rocky or rough soil and the geomembrane liner, reducing puncture risk while supporting subsurface filtration, drainage, and soil separation.',
    questionUr: 'جیومیمبرین کے نیچے نان وون جیو ٹیکسٹائل کیوں بچھائی جاتی ہے؟',
    answerUr:
      'جیو ٹیکسٹائل کپڑا پتھریلی یا سخت زمین اور لائنر شیٹ کے درمیان حفاظتی گدی کا کام کرتا ہے تاکہ شیٹ پنکچر نہ ہو، اور ساتھ ہی پانی کی نکاسی اور مٹی کی علیحدگی میں مدد دیتا ہے۔',
  },
  {
    id: 'pakistan-supply',
    question: 'Do you supply and install geomembrane liners across Pakistan?',
    answer:
      'Yes. From our head office at Office #MB 80, Zainab Tower, Model Town Link Road, Lahore, ENVIRO ENGINEERS supplies geomembrane rolls, geotextiles, and Poly Lock systems and coordinates field installation teams across all of Pakistan.',
    questionUr: 'کیا آپ پورے پاکستان میں سپلائی اور انسٹالیشن فراہم کرتے ہیں؟',
    answerUr:
      'جی ہاں۔ ہمارے لاہور آفس (Office #MB 80، زینب ٹاور، ماڈل ٹاؤن لنک روڈ، لاہور) سے پورے پاکستان میں جیومیمبرین رولز، جیو ٹیکسٹائل، پولی لاک اور انسٹالیشن ٹیموں کی سروس فراہم کی جاتی ہے۔',
  },
  {
    id: 'how-to-order',
    question: 'How can I request a quote or order geomembrane liners from ENVIRO ENGINEERS?',
    answer:
      'You can submit the Project Consultation or Product Order form on this website to send your site dimensions directly via WhatsApp (+92 300 4864923) or Email (engramajeed@yahoo.com / majeedasho@gmail.com), scan the Contact section QR code, or call 0300 4864923 / 0347 4572062.',
    questionUr: 'قیمت معلوم کرنے یا آرڈر دینے کا طریقہ کیا ہے؟',
    answerUr:
      'آپ ویب سائٹ پر موجود فارم کے ذریعے اپنے تالاب یا جگہ کا سائز بھیج کر واٹس ایپ (+92 300 4864923) یا ای میل پر براہِ راست رابطہ کر سکتے ہیں، کانٹیکٹ سیکشن میں QR کوڈ سکین کر سکتے ہیں، یا 0300 4864923 / 0347 4572062 پر کال کر سکتے ہیں۔',
  },
];
