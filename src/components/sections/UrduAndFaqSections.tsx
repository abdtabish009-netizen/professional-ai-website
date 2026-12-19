import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Droplets,
  Factory,
  Fish,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sprout,
  Waves,
} from 'lucide-react';
import { Reveal } from '../Reveal';
import { HOME_FAQS } from '../../data/homeFaqs';
import { SITE_CONFIG } from '../../data/siteConfig';

const URDU_SERVICES = [
  {
    id: 'pond-lining',
    title: 'تالاب کی لائننگ (Pond Lining)',
    body: 'دیہاتی اور زرعی تالابوں میں کالی HDPE اور لچکدار LLDPE جیومیمبرین شیٹ بچھائی جاتی ہے تاکہ بارش، نہر یا ٹیوب ویل کا پانی زمین میں جذب نہ ہو اور لمبے عرصے تک محفوظ رہے۔',
    icon: Droplets,
  },
  {
    id: 'canal-khala',
    title: 'نہر اور کھالے کی سیپیج روکنا',
    body: 'ریتیلی اور نرم زمین میں کھالوں اور نہروں سے ضائع ہونے والے پانی کو روکنے کے لیے شیٹ کو مضبوط ہاٹ ویج ویلڈنگ سے جوڑ کر کناروں کی خندق میں دبا دیا جاتا ہے۔',
    icon: Waves,
  },
  {
    id: 'orchard-drip',
    title: 'باغات اور ڈرپ ایریگیشن کے لیے پانی ذخیرہ',
    body: 'کینو، آم اور دیگر باغات نیز سولر پمپ اور ڈرپ ایریگیشن سسٹم کے لیے صاف پانی ذخیرہ کرنے کے پائیدار تالاب اور ریزرووائر تیار کیے جاتے ہیں۔',
    icon: Sprout,
  },
  {
    id: 'fish-farms',
    title: 'مچھلی فارم کے تالاب (Fish Farms)',
    body: 'مچھلی فارمنگ کے تالابوں میں پانی کی سطح برقرار رکھنے، مٹی کے کٹاؤ کو کم کرنے اور پانی کے ضیاع سے بچاؤ کے لیے UV سے محفوظ لائنر شیٹ فراہم کی جاتی ہے۔',
    icon: Fish,
  },
  {
    id: 'wastewater',
    title: 'گندے پانی کی حفاظت (Wastewater Containment)',
    body: 'فیکٹریوں، ڈیری فارمز اور بائیو گیس پلانٹس کے گندے پانی کے حوضوں کو HDPE شیٹ، جیو ٹیکسٹائل اور پولی لاک سے سیل کیا جاتا ہے تاکہ زیرِ زمین پینے کا پانی محفوظ رہے۔',
    icon: Factory,
  },
  {
    id: 'tank-waterproofing',
    title: 'پانی کے ٹینک کی واٹر پروفنگ',
    body: 'کنکریٹ کے زیرِ زمین اور اوور ہیڈ پانی کے ٹینکوں، بیسمنٹس اور عمارتوں کی بنیادوں کو رساؤ (لیکیج) سے بچانے کے لیے PVC اور HDPE واٹر پروفنگ شیٹس استعمال کی جاتی ہیں۔',
    icon: ShieldCheck,
  },
] as const;

export function UrduAndFaqSections() {
  return (
    <>
      {/* URDU GUIDE SECTION (lang="ur" dir="rtl") */}
      <section
        id="urdu-guide"
        lang="ur"
        dir="rtl"
        className="perf-section py-20 lg:py-24 bg-[#F4F7F8] border-b border-slate-200/80 font-urdu"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-12">
            <p className="text-sm font-semibold text-[#176B87]">
              انوائرو انجینئرز — لاہور، پاکستان (اردو رہنمائی)
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-[#102B3F] leading-[1.5]">
              تالاب، کھالے اور پانی کے ٹینک کی واٹر پروفنگ — پورے پاکستان میں
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#475569] leading-[1.95]">
              ENVIRO ENGINEERS لاہور (پنجاب) سے پورے پاکستان کے کسانوں، زمینداروں، باغات، مچھلی
              فارمز، فیکٹریوں اور ٹھیکیداروں کو HDPE، LLDPE اور PVC جیومیمبرین شیٹس، جیو ٹیکسٹائل،
              پولی لاک اور موقع پر ویلڈنگ انسٹالیشن کی سہولت فراہم کرتا ہے۔
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {URDU_SERVICES.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.id} delayMs={(idx % 3) * 45}>
                  <article className="ee-card-lift h-full p-6 rounded-2xl bg-white border border-slate-200 hover:border-[#176B87]/50 hover:shadow-md">
                    <div className="w-10 h-10 rounded-lg bg-[#F4F7F8] border border-slate-200 flex items-center justify-center text-[#176B87]">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-[#102B3F] leading-[1.6]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm sm:text-base text-[#475569] leading-[1.95]">
                      {item.body}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>

          <div className="mt-10 p-6 sm:p-8 rounded-2xl bg-[#102B3F] text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h3 className="text-xl sm:text-2xl font-bold leading-[1.5]">
                اپنے تالاب یا کھالے کا سائز بھیجیں اور مفت مشورہ حاصل کریں
              </h3>
              <p className="text-sm sm:text-base text-slate-200 leading-[1.9]">
                آفس: Office #MB 80، زینب ٹاور، ماڈل ٹاؤن لنک روڈ، لاہور، پنجاب، پاکستان۔ اوقاتِ کار:
                پیر تا ہفتہ، صبح 9:00 سے شام 6:00 بجے تک (اپائنٹمنٹ کے مطابق)۔
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0" dir="ltr">
              <a
                href={`https://wa.me/923004864923?text=${encodeURIComponent(
                  'السلام علیکم ENVIRO ENGINEERS، مجھے تالاب/کھالے کی لائننگ یا جیومیمبرین شیٹ کے بارے میں معلومات چاہئیں۔'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#236B50] hover:bg-[#1b543f] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="font-mono-tech">{SITE_CONFIG.whatsappDisplay}</span>
              </a>
              <a
                href={SITE_CONFIG.phones[1].href}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-white/25 hover:bg-white/10 text-white text-sm font-mono-tech font-medium transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4 text-[#7DD3FC] shrink-0" aria-hidden="true" />
                <span>{SITE_CONFIG.phones[1].display}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FREQUENTLY ASKED QUESTIONS (Synced 1:1 with FAQPage JSON-LD) */}
      <section id="faq" className="perf-section py-20 lg:py-24 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold tracking-wider text-[#176B87] uppercase">
                Frequently Asked Questions · عام سوالات
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#102B3F] text-balance">
                Common Questions About Geomembrane Liners &amp; Installation
              </h2>
              <p className="mt-3 text-base text-[#516270] leading-relaxed">
                Clear, practical answers in English and simple Urdu covering HDPE, LLDPE, and PVC
                liners, seam testing, geotextile protection, and nationwide delivery across Pakistan.
              </p>
            </div>
            <Link
              to="/guides"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#176B87] hover:text-[#102B3F] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Read All Technical Guides</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {HOME_FAQS.map((faq, idx) => (
              <Reveal key={faq.id} delayMs={(idx % 2) * 50}>
                <article className="ee-card-lift h-full p-6 rounded-2xl border border-slate-200 bg-[#F4F7F8]/55 hover:border-[#176B87]/45 hover:shadow-md flex flex-col justify-between space-y-4">
                  <div>
                    <p className="font-mono-tech text-xs font-semibold text-[#176B87]">
                      {String(idx + 1).padStart(2, '0')}
                    </p>
                    <h3 className="mt-2 font-display text-lg font-bold text-[#102B3F]">
                      {faq.question}
                    </h3>
                    <p className="mt-2 text-sm text-[#475569] leading-relaxed">{faq.answer}</p>
                  </div>

                  <div
                    lang="ur"
                    dir="rtl"
                    className="pt-4 border-t border-slate-200/80 font-urdu text-right"
                  >
                    <p className="text-sm font-bold text-[#102B3F] leading-[1.7]">{faq.questionUr}</p>
                    <p className="mt-1 text-sm text-[#475569] leading-[1.9]">{faq.answerUr}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
