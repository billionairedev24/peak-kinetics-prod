/**
 * Condition pages: patient-education landing pages for the problems
 * patients most often search for. Copy is general information only —
 * no statistics, no outcome promises, no claims about this clinic's
 * results. Each page carries urgent-care ("red flag") guidance and a
 * disclaimer that the page is not medical advice.
 */

export interface ConditionFaq {
  question: string
  answer: string
}

export interface ConditionTreatment {
  title: string
  description: string
}

export interface Condition {
  slug: string
  /** Display name, e.g. "Back Pain". */
  name: string
  /** Page <h1>. */
  headline: string
  metaDescription: string
  /** Short line used on index cards. */
  summary: string
  intro: string[]
  /** General-information list of signs patients commonly report. */
  signs: string[]
  /** Common causes, stated generally. */
  causes: string[]
  /** How physical therapy typically addresses the condition. */
  treatments: ConditionTreatment[]
  /** When to seek urgent or emergency care instead of booking PT first. */
  redFlags: string
  /** Service slugs most relevant to this condition. */
  relatedServices: string[]
  /** Treatment-space photo that matches how this condition is treated. */
  image: string
  imageAlt: string
  faqs: ConditionFaq[]
}

export const CONDITIONS: Condition[] = [
  {
    slug: "back-pain",
    name: "Back Pain",
    headline: "Back Pain Physical Therapy in Round Rock, TX",
    metaDescription:
      "Physical therapy for back pain in Round Rock, TX — evaluation-led care for acute, persistent, and sciatica-type pain. Book at Peak Kinetics: 737-368-2653.",
    summary:
      "Acute flare-ups, persistent low back pain, and pain that travels into the leg — evaluated first, then treated with a plan matched to your findings.",
    intro: [
      "Back pain is one of the most common reasons people seek physical therapy, and it rarely has a single cause. Muscles, joints, discs, and nerves can all contribute, which is why effective care starts with an evaluation rather than a generic exercise sheet. At Peak Kinetics Physical Therapy in Round Rock, your first visit focuses on finding out what is driving your pain, what makes it better or worse, and what you need to get back to — work, exercise, lifting your kids, or simply sitting through the day comfortably.",
      "From there, treatment usually combines hands-on care to calm symptoms, targeted exercise to rebuild strength and movement tolerance, and practical guidance on the positions and activities that aggravate your back. The goal is not just a quieter week — it is a back you can trust, with a plan you understand.",
    ],
    signs: [
      "Aching, stiffness, or sharp pain in the lower, middle, or upper back",
      "Pain that worsens with sitting, bending, lifting, or prolonged standing",
      "Pain, tingling, or numbness that travels into the buttock or leg (often called sciatica-type symptoms)",
      "Morning stiffness that eases as you move around",
      "Recurring flare-ups after activity, travel, or a long workday",
    ],
    causes: [
      "Muscle or ligament strain from lifting, twisting, or a sudden increase in activity",
      "Disc irritation, including disc bulges that can irritate a nearby nerve",
      "Joint stiffness or irritation in the spine's facet joints",
      "Deconditioning — trunk and hip muscles that no longer share load well",
      "Post-surgical recovery after procedures such as discectomy or fusion",
    ],
    treatments: [
      {
        title: "Evaluation first",
        description:
          "We assess movement, strength, nerve function, and the activities that provoke or relieve your pain, then explain the findings in plain language before treatment begins.",
      },
      {
        title: "Hands-on care",
        description:
          "Gentle joint mobilization and soft-tissue techniques can reduce guarding and stiffness so you can move and exercise more comfortably.",
      },
      {
        title: "Progressive exercise",
        description:
          "A graded program for trunk, hip, and leg strength and movement control, progressed as your tolerance improves — not a fixed set of repetitions copied from a chart.",
      },
      {
        title: "Activity and posture coaching",
        description:
          "Practical strategies for sitting, lifting, sleeping positions, and pacing activity so flare-ups become less frequent and less severe.",
      },
    ],
    redFlags:
      "Seek urgent or emergency care first — rather than booking physical therapy — if back pain comes with loss of bladder or bowel control, numbness in the groin or inner-thigh area, rapidly worsening leg weakness, fever, unexplained weight loss, or pain after a significant fall or accident. These can signal conditions that need same-day medical assessment.",
    relatedServices: ["orthopedic-therapy", "pain-management"],
    image: "/clinic/spine-model.svg",
    imageAlt: "Spine model at Peak Kinetics used to explain back pain and how treatment targets its source",
    faqs: [
      {
        question: "Do I need imaging (MRI or X-ray) before physical therapy for back pain?",
        answer:
          "Often not. Many cases of back pain can be evaluated and treated based on your history and a physical examination. If your evaluation suggests imaging or a medical referral would change your care, we will tell you and help you take that step.",
      },
      {
        question: "Should I rest or keep moving with back pain?",
        answer:
          "For most back pain, gentle movement is better than prolonged bed rest. Staying as active as your symptoms allow — walking, changing positions often, and avoiding only the movements that sharply aggravate pain — generally supports recovery. Your therapist will help you find the right level of activity.",
      },
      {
        question: "Can physical therapy help pain that shoots down my leg?",
        answer:
          "Pain, tingling, or numbness traveling into the leg often means a nerve is irritated. Physical therapy commonly addresses this with position and movement strategies, nerve-mobility exercises, and progressive strengthening. If symptoms worsen or weakness develops, we will refer you promptly for medical assessment.",
      },
      {
        question: "How do I book a back pain evaluation in Round Rock?",
        answer:
          "Use the Book Online button on this page, call us at 737-368-2653, message us on WhatsApp, or request a callback. Our clinic is at 2261 Gattis Rd, Suite 125, Round Rock, TX 78664, open Monday through Friday, 9:00 AM to 6:00 PM, with Saturday visits by appointment.",
      },
    ],
  },
  {
    slug: "knee-pain",
    name: "Knee Pain",
    headline: "Knee Pain Physical Therapy in Round Rock, TX",
    metaDescription:
      "Physical therapy for knee pain in Round Rock, TX — arthritis, meniscus and ligament injuries, runner's knee, and post-surgical rehab. Call 737-368-2653.",
    summary:
      "Arthritis, meniscus and ligament injuries, runner's knee, and post-surgical recovery — rebuilt strength, motion, and confidence in your knee.",
    intro: [
      "Knee pain can come from the joint itself, the muscles that control it, or the hip and ankle above and below it. Stairs, squatting, running, and getting up from a chair all load the knee differently, so two people with 'knee pain' often need quite different programs. At Peak Kinetics Physical Therapy in Round Rock, your evaluation looks at the whole leg — strength, alignment, movement patterns, and swelling — before we build your plan.",
      "Whether your knee pain followed an injury, surgery, or simply crept up over time, treatment typically centers on restoring motion, progressively strengthening the quadriceps, hamstrings, and hip muscles, and retraining the movements you need for daily life and sport. The aim is a knee that tolerates load again, not just one that hurts less at rest.",
    ],
    signs: [
      "Pain around or behind the kneecap, especially with stairs, squatting, or sitting for long periods",
      "Swelling, stiffness, or a feeling of tightness in the knee",
      "Catching, clicking, or locking sensations",
      "A sense that the knee might give way or buckle",
      "Pain after running, jumping, or cutting movements in sport",
    ],
    causes: [
      "Osteoarthritis — gradual cartilage wear that makes the joint sensitive to load",
      "Meniscus irritation or tears, from twisting injuries or wear over time",
      "Ligament injuries such as ACL or MCL sprains and tears",
      "Patellofemoral pain ('runner's knee') from load exceeding what the kneecap joint tolerates",
      "Tendinopathy around the knee, including patellar tendon pain in jumping athletes",
      "Post-surgical recovery after procedures such as meniscus surgery, ACL reconstruction, or knee replacement",
    ],
    treatments: [
      {
        title: "Evaluation first",
        description:
          "We examine knee motion, swelling, strength, and how your hip, knee, and ankle work together in squatting, stepping, and — for athletes — running and jumping tasks.",
      },
      {
        title: "Restoring motion and calming the joint",
        description:
          "Gentle mobility work and load management help reduce stiffness and swelling so strengthening can progress comfortably.",
      },
      {
        title: "Progressive strengthening",
        description:
          "A staged program for quadriceps, hamstring, and hip strength — the muscles that protect the knee — progressed by what your knee tolerates, week by week.",
      },
      {
        title: "Movement and return-to-sport training",
        description:
          "For active patients, graded running, agility, and sport-specific drills rebuild confidence and capacity for the demands you are returning to.",
      },
    ],
    redFlags:
      "Seek prompt medical care first if you cannot bear weight after a knee injury, the knee is locked and will not straighten, swelling came on rapidly after a twist or fall, or the knee repeatedly gives way. These can indicate injuries that need medical assessment before rehabilitation.",
    relatedServices: ["orthopedic-therapy", "sports-rehabilitation", "pain-management"],
    image: "/clinic/therapy-gym.webp",
    imageAlt: "Therapy gym used for progressive knee strengthening and return-to-sport training",
    faqs: [
      {
        question: "Can physical therapy help knee arthritis?",
        answer:
          "Yes — exercise-based care is a core treatment for knee osteoarthritis. Strengthening the muscles around the knee, improving motion, and pacing activity can reduce pain and improve function. Your program is matched to your joint's current tolerance and progressed gradually.",
      },
      {
        question: "Do I need surgery for a meniscus tear?",
        answer:
          "Not always. Many meniscus tears, particularly wear-related ones, respond well to rehabilitation focused on strength, motion, and load management. If your knee locks, gives way repeatedly, or fails to progress, we will discuss referral options with you.",
      },
      {
        question: "How soon after knee surgery does physical therapy start?",
        answer:
          "It depends on the procedure and your surgeon's protocol — some programs begin within days of surgery. Bring your surgical instructions to your first visit and we will coordinate your rehabilitation with your surgeon's plan.",
      },
      {
        question: "How do I book a knee evaluation in Round Rock?",
        answer:
          "Use the Book Online button on this page, call us at 737-368-2653, message us on WhatsApp, or request a callback. Our clinic is at 2261 Gattis Rd, Suite 125, Round Rock, TX 78664, open Monday through Friday, 9:00 AM to 6:00 PM, with Saturday visits by appointment.",
      },
    ],
  },
  {
    slug: "dizziness-and-vertigo",
    name: "Dizziness & Vertigo",
    headline: "Dizziness & Vertigo Physical Therapy in Round Rock, TX",
    metaDescription:
      "Vestibular therapy for dizziness and vertigo in Round Rock, TX — BPPV repositioning, gaze stabilization, and balance rehab. Call 737-368-2653 to book.",
    summary:
      "Spinning vertigo, positional dizziness, and unsteadiness — assessed and treated with vestibular rehabilitation, a specialty focus at our clinic.",
    intro: [
      "Dizziness is a symptom, not a diagnosis. It can come from the inner ear's balance system (the vestibular system), blood pressure changes, medication effects, neck problems, or — less commonly — conditions that need urgent medical care. Because the treatment differs completely by cause, the first step is a careful evaluation: what your dizziness feels like, what triggers it, and how your balance and eye movements respond to specific tests.",
      "Vestibular rehabilitation is a specialty focus at Peak Kinetics Physical Therapy in Round Rock. For inner-ear causes such as BPPV (benign paroxysmal positional vertigo), treatment can include repositioning maneuvers performed in the clinic; for other vestibular conditions, graded eye, head, and balance exercises help your brain recalibrate. Our vestibular therapy service page explains the approach in detail.",
    ],
    signs: [
      "A spinning sensation (vertigo), often triggered by rolling over in bed, looking up, or bending down",
      "Brief dizziness when changing head position",
      "Unsteadiness or veering when walking, especially in the dark or on uneven ground",
      "Dizziness or nausea in busy visual environments such as grocery stores or scrolling screens",
      "Difficulty keeping vision stable while moving your head",
    ],
    causes: [
      "BPPV — loose crystals in the inner ear that trigger brief spinning with position changes",
      "Vestibular neuritis or labyrinthitis — inner-ear inflammation, often after a viral illness",
      "Age-related balance changes and deconditioning",
      "Migraine-associated dizziness (vestibular migraine)",
      "Post-concussion dizziness and visual-motion sensitivity",
      "Blood-pressure or medication effects (your therapist will screen for these and refer when appropriate)",
    ],
    treatments: [
      {
        title: "Vestibular evaluation",
        description:
          "We test eye movements, positional responses, balance, and gait to identify which system is contributing to your dizziness and whether physical therapy is the right first step.",
      },
      {
        title: "Repositioning maneuvers for BPPV",
        description:
          "When testing confirms BPPV, canalith repositioning maneuvers (such as the Epley maneuver) are performed in the clinic to guide the loose crystals back where they belong.",
      },
      {
        title: "Gaze-stabilization exercises",
        description:
          "Specific eye-and-head movement exercises retrain the reflex that keeps your vision clear while your head moves.",
      },
      {
        title: "Habituation and balance training",
        description:
          "Graded exposure to the movements and environments that provoke dizziness, plus progressive balance and walking exercises, rebuild steadiness and confidence.",
      },
    ],
    redFlags:
      "Call emergency services or seek urgent care immediately if dizziness comes with slurred speech, facial droop, weakness or numbness on one side, double vision, a sudden severe headache, chest pain, or fainting. These can be signs of stroke or other emergencies and should never wait for a therapy appointment.",
    relatedServices: ["vestibular-therapy", "geriatric-care"],
    image: "/clinic/treatment-room.webp",
    imageAlt: "Treatment room used for vestibular evaluation and repositioning maneuvers for dizziness and vertigo",
    faqs: [
      {
        question: "What is BPPV, and can physical therapy treat it?",
        answer:
          "BPPV (benign paroxysmal positional vertigo) happens when tiny crystals in the inner ear move into a canal where they do not belong, causing brief spinning when you change head position. It is one of the most treatable causes of vertigo: repositioning maneuvers performed by a trained therapist often resolve the positional spinning, and we confirm the diagnosis with positional testing first.",
      },
      {
        question: "Will the exercises make me more dizzy at first?",
        answer:
          "Some vestibular exercises deliberately provoke mild, short-lived dizziness — that is how the brain recalibrates. Your therapist will dose exercises so symptoms stay manageable and settle quickly, and will adjust the program based on your response.",
      },
      {
        question: "Do I need a referral to be seen for dizziness?",
        answer:
          "You can contact us directly to discuss your symptoms and book an evaluation. If your evaluation suggests a medical cause that needs a physician's assessment first, we will tell you plainly and help you take that step. Call us at 737-368-2653 if you are unsure where to start.",
      },
      {
        question: "How do I book a dizziness evaluation in Round Rock?",
        answer:
          "Use the Book Online button on this page, call us at 737-368-2653, message us on WhatsApp, or request a callback. Our clinic is at 2261 Gattis Rd, Suite 125, Round Rock, TX 78664, open Monday through Friday, 9:00 AM to 6:00 PM, with Saturday visits by appointment.",
      },
    ],
  },
  {
    slug: "hip-pain",
    name: "Hip Pain",
    headline: "Hip Pain Physical Therapy in Round Rock, TX",
    metaDescription:
      "Physical therapy for hip pain in Round Rock, TX — groin, outer-hip, and buttock pain, bursitis-type symptoms, and post-surgical rehab. Call 737-368-2653.",
    summary:
      "Groin, outer-hip, or buttock pain that limits walking, stairs, or sleep — evaluated to find whether the hip joint, tendons, or back is driving it.",
    intro: [
      "Hip pain is a location, not a diagnosis. Pain in the groin often points to the hip joint itself, pain on the outer hip is frequently tendon-related, and buttock pain can come from the hip, the deep rotator muscles, or the lower back. At Peak Kinetics Physical Therapy in Round Rock, your evaluation sorts out which structures are involved before treatment begins, so your program targets the right problem.",
      "Treatment usually combines hands-on care, progressive strengthening of the hip and trunk muscles that stabilize the pelvis, and coaching on the positions and loads that provoke your symptoms — sitting, stairs, running, or lying on the painful side.",
    ],
    signs: [
      "Groin pain with walking, pivoting, or getting in and out of a car",
      "Outer-hip pain when lying on that side or climbing stairs",
      "Stiffness putting on socks and shoes or crossing your legs",
      "Clicking, catching, or a pinching feeling in the front of the hip",
      "Buttock pain that worsens with prolonged sitting",
    ],
    causes: [
      "Hip osteoarthritis (wear-related joint changes)",
      "Gluteal tendinopathy — irritation of the tendons on the outer hip, often called bursitis-type pain",
      "Labral irritation or femoroacetabular impingement (FAI) in active patients",
      "Muscle strain of the hip flexors, groin, or hamstrings",
      "Referred pain from the lower back or sacroiliac joint",
      "Post-surgical recovery after hip replacement or arthroscopy",
    ],
    treatments: [
      { title: "Evaluation first", description: "We test hip motion, strength, and walking, and screen the lower back, to identify what is actually generating your pain." },
      { title: "Progressive hip strengthening", description: "A graded program for the gluteal and deep hip muscles that control the pelvis, progressed as your tolerance improves." },
      { title: "Hands-on care", description: "Gentle joint and soft-tissue techniques to ease stiffness and guarding so exercise is more comfortable." },
      { title: "Load and position coaching", description: "Practical changes to sitting, sleeping position, stairs, and training load so irritated tissues can settle." },
    ],
    redFlags:
      "Seek urgent medical care first if hip pain follows a fall or accident and you cannot bear weight, if the hip looks deformed, or if pain comes with fever, unexplained weight loss, or new groin numbness or leg weakness. These need same-day medical assessment rather than a therapy booking.",
    relatedServices: ["orthopedic-therapy", "pain-management"],
    image: "/clinic/therapy-ball-leg.svg",
    imageAlt: "Guided leg rehabilitation exercise on a therapy ball at Peak Kinetics in Round Rock",
    faqs: [
      { question: "Is my hip pain coming from my hip or my back?", answer: "Both are possible, and they are treated differently. Groin pain with limited hip rotation often points to the hip joint; buttock and leg pain with back stiffness may be referred from the spine. Your evaluation tests both so treatment is aimed at the right source." },
      { question: "Can physical therapy help hip arthritis?", answer: "Physical therapy cannot reverse joint changes, but strengthening the muscles around the hip, improving motion, and pacing load commonly reduce pain and improve walking and stair tolerance. If surgery is eventually needed, stronger hips also make recovery easier." },
      { question: "Should I stop walking if my hip hurts?", answer: "Usually not entirely. Keeping walking within a tolerable level maintains strength and joint health. Your therapist will help you find the distance, pace, and surfaces your hip tolerates and build from there." },
      { question: "How do I book a hip evaluation in Round Rock?", answer: "Use the Book Online button on this page, call us at 737-368-2653, message us on WhatsApp, or request a callback. Our clinic is at 2261 Gattis Rd, Suite 125, Round Rock, TX 78664, and home visits are also available." },
    ],
  },
  {
    slug: "shoulder-pain",
    name: "Shoulder Pain",
    headline: "Shoulder Pain Physical Therapy in Round Rock, TX",
    metaDescription:
      "Physical therapy for shoulder pain in Round Rock, TX — rotator cuff problems, frozen shoulder, impingement-type pain, and post-surgical rehab. Call 737-368-2653.",
    summary:
      "Pain reaching overhead, behind your back, or lying on the shoulder — rebuilt motion, rotator cuff strength, and confidence in the arm.",
    intro: [
      "The shoulder trades stability for mobility, which makes it vulnerable when the rotator cuff muscles that center the joint are weak, irritated, or torn — or when the joint capsule stiffens, as in frozen shoulder. At Peak Kinetics Physical Therapy in Round Rock, your evaluation measures motion, strength, and how your shoulder blade and neck contribute, because each cause needs a different program.",
      "Treatment typically progresses from calming pain and restoring motion to strengthening the rotator cuff and shoulder-blade muscles and retraining overhead and lifting tasks. After shoulder surgery, we follow your surgeon's protocol and progress you step by step.",
    ],
    signs: [
      "Pain reaching overhead, out to the side, or behind your back",
      "Night pain, especially lying on the affected shoulder",
      "Weakness lifting the arm or holding objects away from your body",
      "Stiffness — the arm simply will not move as far as the other side",
      "Clicking, catching, or a feeling of instability",
    ],
    causes: [
      "Rotator cuff tendinopathy or tears",
      "Subacromial pain (often called impingement-type pain)",
      "Frozen shoulder (adhesive capsulitis)",
      "Shoulder arthritis",
      "Labral injuries, including in overhead athletes",
      "Post-surgical recovery after rotator cuff repair or shoulder replacement",
    ],
    treatments: [
      { title: "Evaluation first", description: "We assess motion, rotator cuff strength, shoulder-blade control, and neck contribution, then explain the findings in plain language." },
      { title: "Motion restoration", description: "Gentle mobilization and guided stretching, dosed to your irritability — especially important in frozen shoulder." },
      { title: "Rotator cuff strengthening", description: "Progressive exercises for the cuff and shoulder-blade muscles that keep the joint centered and tolerant of load." },
      { title: "Task retraining", description: "Rebuilding reaching, lifting, pushing, and overhead tasks in graded steps matched to your work and sport." },
    ],
    redFlags:
      "Seek urgent medical care first if shoulder pain follows a fall or dislocation, if you cannot move the arm after an injury, or if pain comes with chest pain, shortness of breath, fever, or sudden arm weakness or numbness. These need same-day medical assessment.",
    relatedServices: ["orthopedic-therapy", "sports-rehabilitation"],
    image: "/clinic/manual-therapy-belt.svg",
    imageAlt: "Hands-on physical therapy treatment at Peak Kinetics in Round Rock",
    faqs: [
      { question: "Do I need an MRI before shoulder physical therapy?", answer: "Often not. History and examination usually guide the first phase of care. If your evaluation suggests imaging or a surgical opinion would change your treatment, we will tell you and help you take that step." },
      { question: "Can a rotator cuff tear be treated without surgery?", answer: "Many rotator cuff problems — including some tears — improve with a structured strengthening program, depending on tear size, your age, and your goals. Your evaluation helps determine whether a trial of therapy is appropriate or a surgical referral should come first." },
      { question: "How long does frozen shoulder take to improve?", answer: "Frozen shoulder typically evolves over months, and therapy focuses on maintaining and gradually restoring motion while keeping pain manageable. Your therapist will set expectations based on which phase your shoulder is in." },
      { question: "How do I book a shoulder evaluation in Round Rock?", answer: "Use the Book Online button on this page, call us at 737-368-2653, message us on WhatsApp, or request a callback. Our clinic is at 2261 Gattis Rd, Suite 125, Round Rock, TX 78664, and home visits are also available." },
    ],
  },
  {
    slug: "neck-pain",
    name: "Neck Pain",
    headline: "Neck Pain Physical Therapy in Round Rock, TX",
    metaDescription:
      "Physical therapy for neck pain in Round Rock, TX — stiffness, headaches from the neck, and pain or tingling into the arm. Book at Peak Kinetics: 737-368-2653.",
    summary:
      "Stiffness, tension headaches, or pain and tingling into the arm — evaluated first, then treated with movement, strength, and posture strategies.",
    intro: [
      "Neck pain ranges from morning stiffness after sleeping awkwardly to persistent pain with headaches or symptoms traveling into the shoulder and arm. Muscles, joints, discs, and nerves can all contribute, and desk posture and stress commonly aggravate it. At Peak Kinetics Physical Therapy in Round Rock, your evaluation identifies which structures are involved and screens for anything that needs medical care first.",
      "Treatment usually combines gentle hands-on care, exercises for the deep neck and shoulder-blade muscles that support the head, and practical coaching on workstation setup, sleep position, and movement breaks through the day.",
    ],
    signs: [
      "Stiffness or pain turning your head, especially checking blind spots",
      "Headaches that start at the base of the skull",
      "Aching between the shoulder blades after desk work",
      "Pain, tingling, or numbness traveling into the shoulder, arm, or hand",
      "Symptoms worse with prolonged sitting, phone use, or driving",
    ],
    causes: [
      "Muscle strain and joint stiffness, including after sleeping in an awkward position",
      "Cervical disc irritation that can irritate a nearby nerve",
      "Wear-related joint changes (cervical spondylosis)",
      "Whiplash-type injury after a car accident",
      "Postural overload from prolonged desk, phone, or driving positions",
    ],
    treatments: [
      { title: "Evaluation first", description: "We assess neck motion, strength, nerve function, and headache patterns, and screen for red flags before treatment begins." },
      { title: "Hands-on care", description: "Gentle joint mobilization and soft-tissue techniques to ease stiffness and guarding." },
      { title: "Deep neck and postural strengthening", description: "Targeted exercises for the muscles that support the head and shoulder blades, progressed gradually." },
      { title: "Ergonomic and habit coaching", description: "Workstation, sleep-position, and movement-break strategies so symptoms stop being re-provoked daily." },
    ],
    redFlags:
      "Seek urgent or emergency care first if neck pain follows significant trauma, or comes with arm or leg weakness, clumsiness in the hands, balance problems, fever, unexplained weight loss, or a sudden severe headache unlike any before. These need same-day medical assessment.",
    relatedServices: ["orthopedic-therapy", "pain-management"],
    image: "/clinic/hands-on-care.svg",
    imageAlt: "Hands-on physical therapy care at Peak Kinetics in Round Rock",
    faqs: [
      { question: "Can physical therapy help headaches from my neck?", answer: "Headaches that start at the base of the skull and worsen with neck movement or posture often respond to neck-focused therapy — mobilization, deep neck strengthening, and posture strategies. Your evaluation helps confirm whether your headaches fit that pattern." },
      { question: "What about tingling or numbness into my arm?", answer: "Arm symptoms often mean a nerve in the neck is irritated. Therapy commonly addresses this with position and movement strategies, nerve-mobility exercises, and strengthening. Worsening weakness is a reason for prompt medical referral, which we will arrange if needed." },
      { question: "Is it safe to move my neck when it hurts?", answer: "For most neck pain, gentle movement is better than keeping the neck rigid, and collars are rarely helpful beyond the very short term. Your therapist will show you which movements to use and which to temporarily avoid." },
      { question: "How do I book a neck evaluation in Round Rock?", answer: "Use the Book Online button on this page, call us at 737-368-2653, message us on WhatsApp, or request a callback. Our clinic is at 2261 Gattis Rd, Suite 125, Round Rock, TX 78664, and home visits are also available." },
    ],
  },
]

export function getCondition(slug: string): Condition | undefined {
  return CONDITIONS.find((c) => c.slug === slug)
}
