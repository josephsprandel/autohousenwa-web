<?php
/* The FAQ list, copied from the live faq.php (2026-12-13). One list drives the page and its FAQPage schema. */
$phone_display = '(479) 301-2880';
$phone_link    = 'tel:+14793012880';

$faqs = [
  'Volvo oddities' => [
    [
      'q' => 'I lost the key to my wheel locks. Now what?',
      'a' => '<p>Most newer Volvos come with locking wheel bolts that are designed to resist removal tools, so a tire shop without the key usually has to turn you away. Before anything else, look in the spare-tire well, the glovebox, and the cargo-area side pockets; that is where the key usually hides.</p>
<p>If it is truly gone, you have two options. A Volvo dealer can order a replacement key if you have the code card that came with the car. Or we can remove the locks and replace them with standard wheel bolts. It takes a few minutes, usually without even lifting the car. Call or text <a href="TEL">PHONE</a>.</p>',
    ],
    [
      'q' => 'Something under my car hums or clicks after I shut it off. Is that normal?',
      'a' => '<p>Usually, yes. After you park, many Volvos run a self-test of the fuel-vapor (EVAP) system: a small pump near the rear of the car pressurizes the fuel tank for a few minutes to check for leaks. You may also hear the electric coolant pump or radiator fan keep running for a bit after a hot drive.</p>
<p>What is not normal: grinding, a hum that never stops and drains the battery, or a fuel smell. If you notice any of those, have it checked.</p>',
    ],
    [
      'q' => 'My engine shuts off at red lights. Is something wrong?',
      'a' => '<p>That is the start/stop system saving fuel, and it is normal. The engine restarts the moment you lift off the brake. You can switch it off for the current drive, but it turns itself back on each time you start the car.</p>
<p>If start/stop stops working altogether, or you see a "Start/Stop unavailable" message for days at a time, it is often an early sign of a weak battery. That is worth a quick test.</p>',
    ],
    [
      'q' => 'My car holds the brake at stops by itself.',
      'a' => '<p>That is Auto Hold. It keeps the car from creeping at lights so you can take your foot off the brake, and it releases when you press the accelerator. You can turn it on or off with the button near the gear selector.</p>',
    ],
    [
      'q' => 'How do I change the wiper blades without the arms hitting the hood?',
      'a' => '<p>On most newer Volvos the wipers park under the edge of the hood. Put them in "service position" first, from the settings in the center display, so the arms stand up clear of the hood. Swap the blades, then turn the car on and the wipers return to their normal resting spot.</p>',
    ],
    [
      'q' => 'My plug-in hybrid’s fuel door won’t open right away.',
      'a' => '<p>Plug-in hybrids keep the fuel tank sealed and slightly pressurized, because the gas engine may not run for weeks. Press the fuel-door button and give it a few moments: the car vents the tank first, then unlocks the door. A soft whoosh at the filler is normal. If the door never unlocks, the problem is usually in the tank-venting system, not the door itself.</p>',
    ],
    [
      'q' => 'My key fob battery died and the car won’t start.',
      'a' => '<p>The car can still read a fob with a dead battery if you hold it right next to the backup reader. On most newer Volvos that is a marked spot in the center console or cupholder; the owner’s manual shows the exact location for your model. Replace the coin battery in the fob as soon as you can.</p>',
    ],
    [
      'q' => 'The tire pressure light came on the first cold morning of the year.',
      'a' => '<p>Cold air is denser, so tire pressure drops about 1 PSI for every 10°F the temperature falls. A warning on the first cold morning is usually just that. Check and fill all four tires to the pressure on the driver’s door jamb. If the light comes back after you have filled them, one of the tires probably has a slow leak.</p>',
    ],
    [
      'q' => 'My Volvo still says "Service required" after an oil change somewhere else.',
      'a' => '<p>The service reminder does not reset itself. It is reset with a diagnostic tool, and some quick-lube shops do not have one for Volvo. We can reset it. Keep your receipt either way, since that is your maintenance record.</p>',
    ],
    [
      'q' => 'My check engine light came on right after I got gas.',
      'a' => '<p>Start with the gas cap: make sure it is on and clicked tight. A loose cap is the most common cause. The light can take several days of normal driving to go out on its own after the cap is fixed.</p>
<p>Also, stop pumping at the first click. "Topping off" pushes liquid fuel into the vapor system, which can damage it and cause hard starting right after refueling. If the light stays on or starts flashing, have it checked.</p>',
    ],
  ],
  'About the shop' => [
    [
      'q' => 'Do you only work on Volvos?',
      'a' => '<p>No. Volvo is our specialty, but we work on most makes and models, including other European brands, domestics, and imports. We don’t service dually or heavy-duty trucks, and we generally work on vehicles about 25 years old or newer.</p>',
    ],
    [
      'q' => 'Will having my car serviced at an independent shop void my warranty?',
      'a' => '<p>No. Federal law (the Magnuson-Moss Warranty Act) prevents a manufacturer from voiding your warranty just because maintenance was done somewhere other than the dealer. Follow the maintenance schedule and keep your records, and you are covered.</p>',
    ],
  ],
];

// Swap placeholders and build the schema from the same list
$schema = ['@context' => 'https://schema.org', '@type' => 'FAQPage', 'mainEntity' => []];
foreach ($faqs as $section => &$items) {
  foreach ($items as &$f) {
    $f['a'] = str_replace(['TEL', 'PHONE'], [$phone_link, $phone_display], $f['a']);
    $schema['mainEntity'][] = [
      '@type' => 'Question',
      'name'  => $f['q'],
      'acceptedAnswer' => ['@type' => 'Answer', 'text' => trim(preg_replace('/\s+/', ' ', strip_tags($f['a'])))],
    ];
  }
  unset($f);
}
unset($items);
