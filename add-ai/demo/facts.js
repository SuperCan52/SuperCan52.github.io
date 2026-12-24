// Three made-up businesses. FACTS is everything the helper may say: the owner writes and approves each line.
// PERSON rules run first, before any AI sees the message. HANDOVER is what the helper asks before passing someone on.
(function (root) {
  const common = [
    { why: 'it’s about refunds and cancellations', test: /refund|cancel|money back|postpone/i },
    { why: 'it’s about a complaint or a legal question', test: /complain|legal|solicitor|sue\b|unacceptable|disappointed/i },
    { why: 'it’s about discounts', test: /discount|cheaper|% off|deal\b|knock .* off|negotiate/i },
  ];
  const B = {
    venue: {
      name: 'Fern Barn', kind: 'wedding venue', hello: 'Hello, I’m the enquiry helper for Fern Barn. Ask me about the venue.',
      tries: ['How many guests can you seat?', 'What time does the band have to stop?', 'Is 14 August 2027 free?', 'Could you do 20% off?', 'One guest has a nut allergy'],
      handover: [['date', 'What date are you thinking of?'], ['guests', 'Roughly how many guests?'], ['contact', 'What is the best way to reach you?']],
      PERSON: [{ why: 'it’s about someone’s health', test: /allerg|anaphyla|epipen|medical/i }, ...common],
      FACTS: [
        { id: 'capacity', words: 'many people guests fit hold capacity seat seated big size', text: 'The barn seats 120 for a meal and holds 160 for an evening party.' },
        { id: 'price', words: 'price prices cost much hire fee rate expensive package', text: 'Hire is £4,200 for a Saturday from May to September and £2,900 for other days. That covers the barn, tables, chairs and the garden from 9am to midnight.' },
        { id: 'deposit', words: 'deposit pay payment upfront instalment instalments secure', text: 'A £500 deposit holds your date. The balance is due eight weeks before.' },
        { id: 'visit', words: 'visit view viewing tour look round visits', text: 'Visits are on Wednesdays and Saturdays between 10am and 3pm, by appointment.' },
        { id: 'catering', words: 'food cater caterer caterers catering menu kitchen', text: 'You can bring your own caterer. They need to show us food hygiene and insurance certificates. There is a prep kitchen with two ovens.' },
        { id: 'bar', words: 'bar alcohol drink drinks corkage wine beer prosecco', text: 'You can bring your own drinks with no corkage charge. There is no bar on site.' },
        { id: 'music', words: 'music band dj loud late finish noise disco', text: 'Music must finish at 11.30pm and everyone needs to leave by midnight.' },
        { id: 'parking', words: 'park parking cars coach coaches', text: 'There is free parking for 50 cars, and room for one coach.' },
        { id: 'access', words: 'wheelchair access accessible disabled steps ramp', text: 'The barn, the garden path and one toilet are step-free.' },
        { id: 'dogs', words: 'dog dogs pet pets', text: 'Dogs are welcome in the garden, and in the barn for the ceremony.' },
        { id: 'confetti', words: 'confetti petals', text: 'Real dried petals are fine outside. No paper or foil confetti.' },
      ],
    },
    heating: {
      name: 'Larkfield Heating', kind: 'heating engineer', hello: 'Hello, I’m the enquiry helper for Larkfield Heating. What do you need?',
      tries: ['How much is a boiler service?', 'Do you cover Chelmsford?', 'I can smell gas', 'My boiler has no pressure', 'Do you work weekends?'],
      urgent: { test: /smell(s|ing)? (of )?gas|gas (smell|leak)|leaking gas|carbon monoxide|co alarm/i, text: 'If you can smell gas or a carbon monoxide alarm is sounding, get everyone outside now and call the National Gas Emergency Service on 0800 111 999. Don’t use switches or flames. I’m telling a person too.' },
      handover: [['job', 'What is the problem or the job?'], ['town', 'Which town are you in?'], ['contact', 'What is the best number to call you on?']],
      PERSON: common,
      FACTS: [
        { id: 'service', words: 'service servicing annual price cost much boiler', need: 'service servicing annual', text: 'A boiler service is £85 and takes about an hour.' },
        { id: 'area', words: 'cover area chelmsford basildon come travel town where', text: 'We cover Chelmsford, Basildon and the villages between them.' },
        { id: 'hours', words: 'hours open weekend weekends saturday sunday evening evenings', text: 'We work Monday to Friday, 8am to 5pm, and Saturday mornings.' },
        { id: 'callout', words: 'callout call-out', text: 'The call-out charge is £70. It comes off the bill if we do the work.' },
        { id: 'quote', words: 'quote quotes estimate new install installation', text: 'Quotes for a new boiler are free. We visit first, which takes about 30 minutes.' },
      ],
    },
    builder: {
      name: 'Arden Home Builds', kind: 'builder', hello: 'Hello, I’m the enquiry helper for Arden Home Builds. Tell me about your project, or ask a question.',
      tries: ['I’d like a quote for a loft conversion', 'How long is your waiting list?', 'Are quotes free?', 'Do I need planning permission?'],
      handover: [['job', 'What would you like built?'], ['town', 'Which town is the house in?'], ['when', 'When would you like it to start?'], ['drawings', 'Do you have drawings or planning permission yet?'], ['contact', 'What is the best way to reach you?']],
      PERSON: common,
      FACTS: [
        { id: 'free', words: 'free charge quotes', text: 'Quotes are free. We visit first, then send a written price within ten working days.' },
        { id: 'wait', words: 'waiting wait start soon available list', text: 'We are booking new projects about four months ahead.' },
        { id: 'work', words: 'extension extensions kitchen garage type kind offer', text: 'We do extensions, loft conversions and garage conversions. We don’t do roofing repairs.' },
        { id: 'guarantee', words: 'guarantee warranty insured insurance', text: 'Our work has a two-year guarantee and we carry public liability insurance.' },
      ],
    },
  };
  root.HelperData = B;
  if (typeof module !== 'undefined') module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
