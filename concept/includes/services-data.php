<?php
/*
 * The seven services: one list for the home page's road sign + flyout, services.php and service_details.php.
 * Wording is the live site's (index.php cards + service_details.php). Typical ranges are AutoHouse's own
 * invoices (Sept 2026 review; A/C per Bailey's R-1234yf average) and are a rough idea, not a quote.
 * 'tile' = the short label on the home page's sign; 'icon' = the key of its drawing in concept/assets/drive.js.
 */
$services = [
    1 => [
        'name' => 'Manufacturer-Spec Oil Service',
        'tile' => 'Oil Service',
        'icon' => 'oil',
        'short' => 'Oil and filter service performed to manufacturer specifications using the correct oil grade and quality components - no shortcuts, no guesswork.',
        'intro' => 'Oil and filter service performed to manufacturer specifications using the correct oil grade and quality components. This service is designed for long-term engine protection — not quick-lube shortcuts.',
        'list' => ['Verify oil specification and capacity', 'Replace oil filter and inspect for leaks', 'Check key fluid levels and under-hood condition', 'Reset maintenance reminder (when applicable)'],
        'price' => '$100–$150',
        'time' => '1 hour',
        'image' => 'oil_change',
    ],
    2 => [
        'name' => 'Brake System Service',
        'tile' => 'Brakes',
        'icon' => 'brakes',
        'short' => 'Comprehensive brake inspection and repair focused on safety, performance, and long-term reliability - not just pad replacement.',
        'intro' => 'Brake work should be based on inspection and measurements — not guessing. We evaluate wear, braking performance, and hydraulic condition before recommending parts.',
        'list' => ['Measure pad and rotor wear', 'Inspect calipers, hardware, and brake hoses', 'Check brake fluid condition', 'Recommend repairs based on safety and reliability'],
        'price' => '$450–$700 per axle',
        'time' => '2 hours',
        'image' => 'brakes',
    ],
    3 => [
        'name' => 'Advanced Engine Diagnostics',
        'tile' => 'Diagnostics',
        'icon' => 'diag',
        'short' => 'Data-driven testing and computer diagnostics to accurately identify engine and drivability issues before repairs begin.',
        'intro' => 'Modern vehicles require data-driven diagnostics. We use scan data, testing, and step-by-step verification to identify the cause of drivability issues before repairs begin.',
        'list' => ['Scan for codes and review live data', 'Guided testing to confirm root cause', 'Clear explanation of findings and next steps', 'Repair recommendations based on test results'],
        'price' => '$160–$320',
        'time' => '1-2 hours',
        'image' => 'diagnostics',
    ],
    4 => [
        'name' => 'Tire Rotation & Brake Wear Inspection',
        'tile' => 'Tire Rotation',
        'icon' => 'tire',
        'short' => 'Tire rotation combined with a brake wear inspection to promote even tire life and identify issues early.',
        'intro' => 'Tire rotation helps maximize tire life and improve ride quality. We rotate tires correctly and include a brake wear inspection so small issues don’t turn into expensive repairs.',
        'list' => ['Rotate tires for even wear', 'Inspect brake pad wear and rotor condition', 'Check tire condition and inflation', 'Note alignment or suspension concerns when observed'],
        'price' => '$40–$50',
        'time' => '30 minutes',
        'image' => 'tire_rotation',
    ],
    5 => [
        'name' => 'Battery & Charging System Service',
        'tile' => 'Battery',
        'icon' => 'battery',
        'short' => 'Battery and charging system testing, replacement if needed, and terminal service to prevent starting and electrical issues.',
        'intro' => 'A weak battery is often a symptom, not the whole story. We test the battery and charging system together so you don’t end up replacing parts unnecessarily.',
        'list' => ['Battery test (capacity/health)', 'Charging system output check', 'Terminal and connection inspection', 'Replacement recommendations based on test results'],
        'price' => '$100 testing · $200–$350 replaced',
        'time' => '30 minutes – 1 hour',
        'image' => 'battery',
    ],
    6 => [
        'name' => 'A/C System Diagnostics & Repair',
        'tile' => 'A/C Service',
        'icon' => 'ac',
        'short' => 'System-level diagnosis and repair of automotive air conditioning systems for reliable cooling and proper operation.',
        'intro' => 'A/C problems can come from leaks, pressure control issues, electrical faults, or component failure. We diagnose first, then recommend the correct repair.',
        'list' => ['System performance evaluation', 'Leak and pressure diagnostics as needed', 'Electrical checks for controls and fans', 'Repair options explained clearly before work begins'],
        'price' => '$160 to diagnose · about $350 for R‑1234yf service',
        'time' => '1-2 hours',
        'image' => 'ac',
    ],
    7 => [
        'name' => 'Pre-Purchase & Vehicle Inspections',
        'tile' => 'Inspections',
        'icon' => 'inspect',
        'short' => 'Thorough vehicle inspections designed to uncover existing or developing issues before they become expensive repairs.',
        'intro' => 'A thorough inspection can prevent expensive surprises. Whether you’re buying a used vehicle or just want peace of mind, we provide a clear report and prioritized recommendations.',
        'list' => ['Visual inspection of major systems', 'Brake, tire, fluid, and leak checks', 'Notes on safety and immediate concerns', 'Clear summary of findings and next steps'],
        'price' => '$160–$240',
        'time' => '1–1.5 hours',
        'image' => 'inspection',
    ],
];

/*
 * What customers get from the shop's RO Engine system. Only features live for AutoHouse (checked against
 * roengine docs/FEATURES.md and the live site's own wording, 2026-12-13): no online payment (Pay by link is
 * not confirmed live). Website chat added 2026-12-13, when the owner turned it on at AutoHouse. Edit here; the billboard, the home page,
 * About and Connect all read this list.
 */
$roe_features = [
    ['t' => 'Text updates on your car', 'd' => 'Appointment reminders, status updates and a text when it’s ready, if you opt in.'],
    ['t' => 'A digital inspection with photos', 'd' => 'See what the technician saw: photos of the worn part, not just a line on a bill.'],
    ['t' => 'Estimates you approve from your phone', 'd' => 'Each item explained, approved or declined one at a time, on a secure link.'],
    ['t' => 'Your car’s history in My account', 'd' => 'Past visits, invoices and recommendations, any time you want them.'],
    ['t' => 'Book online, day or night', 'd' => 'Pick a time that works; we confirm it.'],
    ['t' => 'Calls answered 24/7 for scheduling', 'd' => 'Book or change an appointment by phone any time.'],
    ['t' => 'Questions? Chat with us right here', 'd' => 'Ask about hours, services or booking with the Chat button on this site.'],
];
