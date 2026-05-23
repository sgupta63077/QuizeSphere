import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Quiz from './models/Quiz.js';
import Question from './models/Question.js';
import Result from './models/Result.js';

// Load Environment Configuration
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/quiz-system';

const seedDatabase = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(MONGO_URI);
    console.log('Database connected successfully.');

    // Clear existing collections
    console.log('Clearing existing data collections...');
    await User.deleteMany({});
    await Quiz.deleteMany({});
    await Question.deleteMany({});
    await Result.deleteMany({});
    console.log('Collections cleared.');

    // Create Test Users
    console.log('Inserting test user accounts...');
    
    // Admin User
    const adminUser = await User.create({
      username: 'Administrator',
      email: 'admin@test.com',
      password: 'admin123', // Will be hashed pre-save by User model
      role: 'admin',
    });

    // Student User
    const studentUser = await User.create({
      username: 'Test Student',
      email: 'student@test.com',
      password: 'password123',
      role: 'student',
    });

    // Leaderboard dummy competitors
    const userAlice = await User.create({
      username: 'Alice Dev',
      email: 'alice@test.com',
      password: 'password123',
      role: 'student',
    });

    const userBob = await User.create({
      username: 'Bob Net',
      email: 'bob@test.com',
      password: 'password123',
      role: 'student',
    });

    const userCharlie = await User.create({
      username: 'Charlie Scholar',
      email: 'charlie@test.com',
      password: 'password123',
      role: 'student',
    });

    console.log('Test users created successfully.');

    // ----------------------------------------------------
    // QUIZ 1: JavaScript Basics
    // ----------------------------------------------------
    console.log('Seeding Quiz 1: JavaScript Basics...');
    const quizJS = await Quiz.create({
      title: 'JavaScript Basics',
      description: 'Test your understanding of core JavaScript elements including loops, alerts, functions, operators, and arrays.',
      category: 'Programming',
      difficulty: 'Easy',
      duration: 10, // minutes
      creator: adminUser._id,
      negativeMarking: false,
      totalMarks: 10,
      passingMarks: 4,
    });

    const qJS = [
      {
        quizId: quizJS._id,
        questionText: 'What is the correct syntax for referring to an external script called "xxx.js"?',
        options: ['<script href="xxx.js">', '<script name="xxx.js">', '<script src="xxx.js">', '<script file="xxx.js">'],
        correctOption: 2,
        marks: 1,
        explanation: 'In HTML, the src attribute is used to specify the URL of an external script file.',
      },
      {
        quizId: quizJS._id,
        questionText: 'How do you write "Hello World" in an alert box?',
        options: ['msgBox("Hello World");', 'alertBox("Hello World");', 'msg("Hello World");', 'alert("Hello World");'],
        correctOption: 3,
        marks: 1,
        explanation: 'The alert() method displays an alert box with a specified message and an OK button.',
      },
      {
        quizId: quizJS._id,
        questionText: 'How do you create a function in JavaScript?',
        options: ['function myFunction()', 'function:myFunction()', 'function = myFunction()', 'create myFunction()'],
        correctOption: 0,
        marks: 1,
        explanation: 'A JavaScript function is defined with the function keyword, followed by a name, followed by parentheses.',
      },
      {
        quizId: quizJS._id,
        questionText: 'How do you write an IF statement in JavaScript?',
        options: ['if i = 5 then', 'if (i == 5)', 'if i = 5', 'if i == 5 then'],
        correctOption: 1,
        marks: 1,
        explanation: 'In JavaScript, conditional blocks wrap the test expression in parentheses, using "==" or "===" for comparisons.',
      },
      {
        quizId: quizJS._id,
        questionText: 'How does a FOR loop start?',
        options: ['for (i = 0; i <= 5)', 'for (i <= 5; i++)', 'for (i = 0; i <= 5; i++)', 'for i = 1 to 5'],
        correctOption: 2,
        marks: 1,
        explanation: 'A standard FOR loop contains three parts: initialization, condition, and increment expression, separated by semicolons.',
      },
      {
        quizId: quizJS._id,
        questionText: 'How can you add a comment in JavaScript?',
        options: ["'This is a comment", '// This is a comment', '<!-- This is a comment -->', '* This is a comment'],
        correctOption: 1,
        marks: 1,
        explanation: 'JavaScript uses double forward slashes (//) for single-line comments.',
      },
      {
        quizId: quizJS._id,
        questionText: 'What is the correct way to write a JavaScript array?',
        options: ['var txt = new Array("tim","kim","jim")', 'var txt = new Array:1=("tim")2=("kim")', 'var txt = ("tim", "kim", "jim")', 'var txt = ["tim", "kim", "jim"]'],
        correctOption: 3,
        marks: 1,
        explanation: 'Although both Array constructor and array literals are fine, literal brackets [] are standard and highly recommended.',
      },
      {
        quizId: quizJS._id,
        questionText: 'How do you round the number 7.25 to the nearest integer?',
        options: ['Round(7.25)', 'Math.rnd(7.25)', 'Math.round(7.25)', 'rnd(7.25)'],
        correctOption: 2,
        marks: 1,
        explanation: 'Math.round(x) returns the value of a number rounded to the nearest integer.',
      },
      {
        quizId: quizJS._id,
        questionText: 'Which operator is used to assign a value to a variable?',
        options: ['*', '=', '-', 'x'],
        correctOption: 1,
        marks: 1,
        explanation: 'The "=" sign is the assignment operator in JavaScript. It assigns a value to a variable.',
      },
      {
        quizId: quizJS._id,
        questionText: 'Which event occurs when the user clicks on an HTML element?',
        options: ['onchange', 'onmouseclick', 'onclick', 'onmouseover'],
        correctOption: 2,
        marks: 1,
        explanation: 'The onclick event handler attribute executes JavaScript code when an element is clicked.',
      },
    ];

    const jsQuestions = await Question.insertMany(qJS);
    quizJS.questions = jsQuestions.map((q) => q._id);
    await quizJS.save();

    // ----------------------------------------------------
    // QUIZ 2: Computer Networks Fundamentals
    // ----------------------------------------------------
    console.log('Seeding Quiz 2: Computer Networks Fundamentals...');
    const quizCN = await Quiz.create({
      title: 'Computer Networks Fundamentals',
      description: 'Evaluate your knowledge of networking topologies, ports, IPv4 protocols, and the standard OSI layers models.',
      category: 'Computer Networks',
      difficulty: 'Medium',
      duration: 12,
      creator: adminUser._id,
      negativeMarking: true,
      negativeMarksPerQuestion: 0.25,
      totalMarks: 10,
      passingMarks: 4,
    });

    const qCN = [
      {
        quizId: quizCN._id,
        questionText: 'What does IP stand for?',
        options: ['Internet Provider', 'Internet Protocol', 'Intranet Process', 'Instant Packet'],
        correctOption: 1,
        marks: 1,
        explanation: 'IP stands for Internet Protocol, which is the principal communications protocol in the Internet protocol suite.',
      },
      {
        quizId: quizCN._id,
        questionText: 'Which layer of the OSI model is responsible for routing packets?',
        options: ['Transport Layer', 'Physical Layer', 'Network Layer', 'Data Link Layer'],
        correctOption: 2,
        marks: 1,
        explanation: 'The Network Layer (Layer 3) handles routing, logical addressing (IP), and packet forwarding.',
      },
      {
        quizId: quizCN._id,
        questionText: 'What is the standard port number for unencrypted HTTP traffic?',
        options: ['443', '80', '21', '25'],
        correctOption: 1,
        marks: 1,
        explanation: 'Port 80 is the default port used by web servers for unsecure HTTP web page requests.',
      },
      {
        quizId: quizCN._id,
        questionText: 'Which protocol is used to securely browse websites with SSL/TLS encryption?',
        options: ['HTTP', 'FTP', 'HTTPS', 'SMTP'],
        correctOption: 2,
        marks: 1,
        explanation: 'HTTPS (Hypertext Transfer Protocol Secure) encrypts HTTP requests using SSL/TLS protocols.',
      },
      {
        quizId: quizCN._id,
        questionText: 'What is the main purpose of the DNS (Domain Name System)?',
        options: ['To secure web traffic', 'To assign IP addresses dynamically', 'To translate human-readable domain names to computer IP addresses', 'To route packets across networks'],
        correctOption: 2,
        marks: 1,
        explanation: 'DNS maps hostname strings (e.g. google.com) to machine IP endpoints (e.g. 142.250.190.46).',
      },
      {
        quizId: quizCN._id,
        questionText: 'What is the size of an IPv4 address?',
        options: ['32 bits', '64 bits', '128 bits', '16 bits'],
        correctOption: 0,
        marks: 1,
        explanation: 'An IPv4 address contains 32 bits, divided into 4 octets represented in dotted-decimal format.',
      },
      {
        quizId: quizCN._id,
        questionText: 'Which network topology connects all device nodes to a single central coaxial cable?',
        options: ['Star Topology', 'Ring Topology', 'Mesh Topology', 'Bus Topology'],
        correctOption: 3,
        marks: 1,
        explanation: 'Bus topology links all network nodes along a single shared linear cable, terminated at ends.',
      },
      {
        quizId: quizCN._id,
        questionText: 'What does LAN stand for?',
        options: ['Local Area Network', 'Link Access Node', 'Lightweight Area Network', 'Logical Address Number'],
        correctOption: 0,
        marks: 1,
        explanation: 'LAN stands for Local Area Network, which connects computers within a localized space like homes or schools.',
      },
      {
        quizId: quizCN._id,
        questionText: 'Which device operates primarily at the Physical Layer (Layer 1) of the OSI model?',
        options: ['Router', 'Switch', 'Hub', 'Bridge'],
        correctOption: 2,
        marks: 1,
        explanation: 'Hubs are Layer 1 physical elements. They broadcast received electrical signals to all active port cables blindly.',
      },
      {
        quizId: quizCN._id,
        questionText: 'Which protocol is connection-oriented, offering handshakes and guaranteed byte-order transfers?',
        options: ['UDP', 'TCP', 'IP', 'ICMP'],
        correctOption: 1,
        marks: 1,
        explanation: 'TCP (Transmission Control Protocol) uses a three-way handshake to establish a reliable, sequenced connection.',
      },
    ];

    const cnQuestions = await Question.insertMany(qCN);
    quizCN.questions = cnQuestions.map((q) => q._id);
    await quizCN.save();

    // ----------------------------------------------------
    // QUIZ 3: General Knowledge Challenge
    // ----------------------------------------------------
    console.log('Seeding Quiz 3: General Knowledge Challenge...');
    const quizGK = await Quiz.create({
      title: 'General Knowledge Challenge',
      description: 'Showcase your global awareness about painters, capitals, currencies, geographical standards, and historic timelines.',
      category: 'General Knowledge',
      difficulty: 'Easy',
      duration: 10,
      creator: adminUser._id,
      negativeMarking: false,
      totalMarks: 10,
      passingMarks: 4,
    });

    const qGK = [
      {
        quizId: quizGK._id,
        questionText: 'Which is the largest ocean on Earth?',
        options: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'],
        correctOption: 3,
        marks: 1,
        explanation: 'The Pacific Ocean is the largest and deepest of Earth\'s oceanic divisions, covering 30% of the surface.',
      },
      {
        quizId: quizGK._id,
        questionText: 'Who painted the famous masterpiece "Mona Lisa"?',
        options: ['Vincent van Gogh', 'Leonardo da Vinci', 'Pablo Picasso', 'Michelangelo'],
        correctOption: 1,
        marks: 1,
        explanation: 'Leonardo da Vinci painted the Mona Lisa, an iconic portrait created during the Italian Renaissance.',
      },
      {
        quizId: quizGK._id,
        questionText: 'Which country is widely known as the "Land of the Rising Sun"?',
        options: ['China', 'Japan', 'South Korea', 'Thailand'],
        correctOption: 1,
        marks: 1,
        explanation: 'Japan is referenced as the Land of the Rising Sun because the sun rises in the east relative to Asian lands.',
      },
      {
        quizId: quizGK._id,
        questionText: 'What is the capital city of France?',
        options: ['Rome', 'Madrid', 'Berlin', 'Paris'],
        correctOption: 3,
        marks: 1,
        explanation: 'Paris is the official capital city and most populous region of the French Republic.',
      },
      {
        quizId: quizGK._id,
        questionText: 'Which is the tallest mountain in the world above sea level?',
        options: ['Mount K2', 'Mount Kilimanjaro', 'Mount Everest', 'Mount Denali'],
        correctOption: 2,
        marks: 1,
        explanation: 'Mount Everest, located in the Himalayas, is the highest mountain peak, measuring 8,848 meters.',
      },
      {
        quizId: quizGK._id,
        questionText: 'Who authored the romantic tragic play "Romeo and Juliet"?',
        options: ['William Shakespeare', 'Charles Dickens', 'Mark Twain', 'Jane Austen'],
        correctOption: 0,
        marks: 1,
        explanation: 'William Shakespeare wrote Romeo and Juliet early in his theatrical career, outlining a famous tragic romance.',
      },
      {
        quizId: quizGK._id,
        questionText: 'Which currency is used in the United Kingdom?',
        options: ['Euro', 'Dollar', 'Pound Sterling', 'Yen'],
        correctOption: 2,
        marks: 1,
        explanation: 'The Pound Sterling (£) is the official currency of the United Kingdom and its territories.',
      },
      {
        quizId: quizGK._id,
        questionText: 'Which solar planet is widely known as the "Red Planet"?',
        options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
        correctOption: 1,
        marks: 1,
        explanation: 'Mars is called the Red Planet because iron minerals in its soil oxidize, leaving a rusty crimson glow.',
      },
      {
        quizId: quizGK._id,
        questionText: 'What is the largest mammal currently known on Earth?',
        options: ['African Elephant', 'Blue Whale', 'Giraffe', 'Colossal Squid'],
        correctOption: 1,
        marks: 1,
        explanation: 'The Blue Whale is the largest mammal, weighing up to 190 tons and measuring 30 meters.',
      },
      {
        quizId: quizGK._id,
        questionText: 'In which year did World War II officially conclude?',
        options: ['1918', '1945', '1939', '1950'],
        correctOption: 1,
        marks: 1,
        explanation: 'World War II concluded in 1945 with the formal unconditional surrender of Axis forces.',
      },
    ];

    const gkQuestions = await Question.insertMany(qGK);
    quizGK.questions = gkQuestions.map((q) => q._id);
    await quizGK.save();

    // ----------------------------------------------------
    // QUIZ 4: Basic Science Quiz
    // ----------------------------------------------------
    console.log('Seeding Quiz 4: Basic Science Quiz...');
    const quizSC = await Quiz.create({
      title: 'Basic Science Quiz',
      description: 'Revisit core chemistry, cell biology, human anatomy, solar positions, and physical force laws.',
      category: 'Science',
      difficulty: 'Medium',
      duration: 12,
      creator: adminUser._id,
      negativeMarking: false,
      totalMarks: 10,
      passingMarks: 4,
    });

    const qSC = [
      {
        quizId: quizSC._id,
        questionText: 'What is the chemical symbol representing Water?',
        options: ['CO2', 'H2O', 'O2', 'NaCl'],
        correctOption: 1,
        marks: 1,
        explanation: 'H2O indicates a molecule made of two hydrogen atoms bonded to one oxygen atom.',
      },
      {
        quizId: quizSC._id,
        questionText: 'What gas do plants absorb from the atmosphere for photosynthesis?',
        options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Hydrogen'],
        correctOption: 2,
        marks: 1,
        explanation: 'Plants absorb Carbon Dioxide (CO2) from the air to convert solar radiation into chemical sugars.',
      },
      {
        quizId: quizSC._id,
        questionText: 'Which organ in the human body is responsible for pumping blood?',
        options: ['Lungs', 'Brain', 'Kidneys', 'Heart'],
        correctOption: 3,
        marks: 1,
        explanation: 'The heart is a muscular organ that pumps oxygenated and deoxygenated blood through blood vessels.',
      },
      {
        quizId: quizSC._id,
        questionText: 'What structure is widely referred to as the "powerhouse of the cell"?',
        options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Endoplasmic Reticulum'],
        correctOption: 2,
        marks: 1,
        explanation: 'Mitochondria convert glucose molecules into ATP, providing chemical power to cellular activities.',
      },
      {
        quizId: quizSC._id,
        questionText: 'Which planet in our solar system is physically closest to the Sun?',
        options: ['Venus', 'Earth', 'Mars', 'Mercury'],
        correctOption: 3,
        marks: 1,
        explanation: 'Mercury is the closest planet to the Sun, completing a full orbit every 88 Earth days.',
      },
      {
        quizId: quizSC._id,
        questionText: 'What is the primary source of thermal and light energy for Earth?',
        options: ['The Moon', 'The Sun', 'Geothermal Heat', 'Fossil Fuels'],
        correctOption: 1,
        marks: 1,
        explanation: 'The Sun, a central yellow star, supplies the light radiation supporting biosphere systems on Earth.',
      },
      {
        quizId: quizSC._id,
        questionText: 'What is the boiling point of pure water at sea level standard conditions?',
        options: ['90°C', '0°C', '100°C', '120°C'],
        correctOption: 2,
        marks: 1,
        explanation: 'Water boils at 100 degrees Celsius (212°F) under standard atmospheric pressures.',
      },
      {
        quizId: quizSC._id,
        questionText: 'Which vitamin is synthesized in the human skin when exposed directly to sunlight?',
        options: ['Vitamin A', 'Vitamin B12', 'Vitamin C', 'Vitamin D'],
        correctOption: 3,
        marks: 1,
        explanation: 'Exposure to ultraviolet rays triggers cholesterol chemical conversions in the skin into active Vitamin D.',
      },
      {
        quizId: quizSC._id,
        questionText: 'What is the physical force that pulls objects toward the center of the Earth?',
        options: ['Magnetism', 'Friction', 'Gravity', 'Centrifugal Force'],
        correctOption: 2,
        marks: 1,
        explanation: 'Gravity is the fundamental force of attraction by which massive celestial bodies pull matter to their core.',
      },
      {
        quizId: quizSC._id,
        questionText: 'What is the hardest natural substance known on Earth?',
        options: ['Gold', 'Iron', 'Diamond', 'Quartz'],
        correctOption: 2,
        marks: 1,
        explanation: 'Diamond is an allotrope of carbon, structured in a solid covalent crystal lattice, marking the highest hardness.',
      },
    ];

    const scQuestions = await Question.insertMany(qSC);
    quizSC.questions = scQuestions.map((q) => q._id);
    await quizSC.save();

    // ----------------------------------------------------
    // QUIZ 5: Aptitude and Logical Reasoning
    // ----------------------------------------------------
    console.log('Seeding Quiz 5: Aptitude and Logical Reasoning...');
    const quizAP = await Quiz.create({
      title: 'Aptitude and Logical Reasoning',
      description: 'Evaluate your quantitative speeds, logical deductions, sequences, coding puzzles, and relative ratios.',
      category: 'Aptitude',
      difficulty: 'Medium',
      duration: 15,
      creator: adminUser._id,
      negativeMarking: true,
      negativeMarksPerQuestion: 0.5,
      totalMarks: 10,
      passingMarks: 5,
    });

    const qAP = [
      {
        quizId: quizAP._id,
        questionText: 'If a doctor gives you 3 pills and tells you to take one every half hour, how long will they last?',
        options: ['1 hour', '1.5 hours', '2 hours', '30 minutes'],
        correctOption: 0,
        marks: 1,
        explanation: 'Pill 1 is taken immediately (0 min), Pill 2 is taken after 30 mins, Pill 3 is taken at 60 mins. Total duration is exactly 1 hour.',
      },
      {
        quizId: quizAP._id,
        questionText: 'Look at this sequence: 2, 4, 8, 16, 32, ... What number should come next?',
        options: ['48', '64', '40', '56'],
        correctOption: 1,
        marks: 1,
        explanation: 'Each subsequent term in this geometric sequence doubles the preceding term. 32 * 2 = 64.',
      },
      {
        quizId: quizAP._id,
        questionText: 'A train running at a speed of 60 km/hr crosses a telephone pole in 9 seconds. What is the length of the train in meters?',
        options: ['150 meters', '120 meters', '180 meters', '100 meters'],
        correctOption: 0,
        marks: 1,
        explanation: 'Speed = 60 * (5/18) m/s = 50/3 m/s. Length = Speed * Time = (50/3) * 9 = 150 meters.',
      },
      {
        quizId: quizAP._id,
        questionText: 'Identify the odd one out of these choices: Apple, Orange, Grape, Potato.',
        options: ['Apple', 'Orange', 'Potato', 'Grape'],
        correctOption: 2,
        marks: 1,
        explanation: 'Apple, Orange, and Grape are tree/vine fruits, whereas a Potato is an underground root tuber.',
      },
      {
        quizId: quizAP._id,
        questionText: 'If "BLUE" is coded as "CVVF" in a cipher, what is the encrypted code for "RED"?',
        options: ['SFE', 'SGF', 'SHG', 'TEF'],
        correctOption: 1,
        marks: 1,
        explanation: 'The pattern shifts characters forward based on index position: 1st char shifts by +1 (R->S), 2nd char shifts by +2 (E->G), 3rd shifts by +2 (D->F). Thus, RED becomes SGF.',
      },
      {
        quizId: quizAP._id,
        questionText: 'A father is twice as old as his son. 20 years ago, the father was 4 times as old as his son. How old is the son now?',
        options: ['25 years', '30 years', '40 years', '20 years'],
        correctOption: 1,
        marks: 1,
        explanation: 'Let Son = S, Father = 2S. 2S - 20 = 4(S - 20) => 2S - 20 = 4S - 80 => 2S = 60 => S = 30 years.',
      },
      {
        quizId: quizAP._id,
        questionText: 'If 5 workers can build a brick wall in 12 days, how many days will it take 6 workers to build the identical wall?',
        options: ['10 days', '8 days', '15 days', '14 days'],
        correctOption: 0,
        marks: 1,
        explanation: 'Total work constant = 5 * 12 = 60 man-days. Days for 6 workers = 60 / 6 = 10 days.',
      },
      {
        quizId: quizAP._id,
        questionText: 'In a group of cows and chickens, the total number of legs is 14 more than twice the number of heads. How many cows are there?',
        options: ['5', '7', '8', '10'],
        correctOption: 1,
        marks: 1,
        explanation: 'Let C = Cows, H = Chickens. Legs = 4C + 2H. Heads = C + H. 4C + 2H = 2(C + H) + 14 => 4C + 2H = 2C + 2H + 14 => 2C = 14 => Cows (C) = 7.',
      },
      {
        quizId: quizAP._id,
        questionText: 'Complete the analogy: 8 is to 64 as 9 is to ...',
        options: ['72', '81', '90', '18'],
        correctOption: 1,
        marks: 1,
        explanation: 'The relationship squares the number. 8^2 = 64. Similarly, 9^2 = 81.',
      },
      {
        quizId: quizAP._id,
        questionText: 'Introducing a boy, a girl said, "He is the son of the daughter of the father of my uncle." How is the boy related to the girl?',
        options: ['Brother', 'Nephew', 'Uncle', 'Son'],
        correctOption: 0,
        marks: 1,
        explanation: 'Father of uncle is grandfather. Daughter of grandfather is mother or aunt. Son of mother/aunt is brother or cousin. Since cousin is not an option, Brother is the correct biological relationship.',
      },
    ];

    const apQuestions = await Question.insertMany(qAP);
    quizAP.questions = apQuestions.map((q) => q._id);
    await quizAP.save();

    // ----------------------------------------------------
    // Create Leaderboard Dummy Results
    // ----------------------------------------------------
    console.log('Seeding Leaderboard Mock Results...');

    // Attempt 1: Alice completes JS Basics (100% Score)
    await Result.create({
      userId: userAlice._id,
      quizId: quizJS._id,
      playerName: 'Alice Dev',
      email: 'alice@test.com',
      score: 10,
      percentage: 100,
      passed: true,
      timeTaken: 120, // 2 minutes
      totalQuestions: jsQuestions.length,
      correctAnswers: 10,
      answers: jsQuestions.map((q) => ({
        questionId: q._id,
        selectedOption: q.correctOption,
        isCorrect: true,
      })),
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    });

    // Attempt 2: Bob completes CN Fundamentals (80% Score)
    await Result.create({
      userId: userBob._id,
      quizId: quizCN._id,
      playerName: 'Bob Net',
      email: 'bob@test.com',
      score: 8,
      percentage: 80,
      passed: true,
      timeTaken: 360,
      totalQuestions: cnQuestions.length,
      correctAnswers: 8,
      answers: cnQuestions.map((q, idx) => ({
        questionId: q._id,
        selectedOption: idx < 8 ? q.correctOption : (q.correctOption + 1) % 4, // 8 correct, 2 wrong
        isCorrect: idx < 8,
      })),
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    });

    // Attempt 3: Charlie completes GK Challenge (90% Score)
    await Result.create({
      userId: userCharlie._id,
      quizId: quizGK._id,
      playerName: 'Charlie Scholar',
      email: 'charlie@test.com',
      score: 9,
      percentage: 90,
      passed: true,
      timeTaken: 180,
      totalQuestions: gkQuestions.length,
      correctAnswers: 9,
      answers: gkQuestions.map((q, idx) => ({
        questionId: q._id,
        selectedOption: idx < 9 ? q.correctOption : (q.correctOption + 1) % 4, // 9 correct, 1 wrong
        isCorrect: idx < 9,
      })),
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    });

    // Attempt 4: Alice completes Science Quiz (70% Score)
    await Result.create({
      userId: userAlice._id,
      quizId: quizSC._id,
      playerName: 'Alice Dev',
      email: 'alice@test.com',
      score: 7,
      percentage: 70,
      passed: true,
      timeTaken: 240,
      totalQuestions: scQuestions.length,
      correctAnswers: 7,
      answers: scQuestions.map((q, idx) => ({
        questionId: q._id,
        selectedOption: idx < 7 ? q.correctOption : (q.correctOption + 1) % 4,
        isCorrect: idx < 7,
      })),
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
    });

    // Attempt 5: Bob completes Aptitude Quiz (90% Score)
    await Result.create({
      userId: userBob._id,
      quizId: quizAP._id,
      playerName: 'Bob Net',
      email: 'bob@test.com',
      score: 9,
      percentage: 90,
      passed: true,
      timeTaken: 480,
      totalQuestions: apQuestions.length,
      correctAnswers: 9,
      answers: apQuestions.map((q, idx) => ({
        questionId: q._id,
        selectedOption: idx < 9 ? q.correctOption : (q.correctOption + 1) % 4,
        isCorrect: idx < 9,
      })),
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    });

    // Attempt 6: Charlie completes JS Basics (50% Score)
    await Result.create({
      userId: userCharlie._id,
      quizId: quizJS._id,
      playerName: 'Charlie Scholar',
      email: 'charlie@test.com',
      score: 5,
      percentage: 50,
      passed: true,
      timeTaken: 300,
      totalQuestions: jsQuestions.length,
      correctAnswers: 5,
      answers: jsQuestions.map((q, idx) => ({
        questionId: q._id,
        selectedOption: idx < 5 ? q.correctOption : -1, // 5 correct, 5 skipped
        isCorrect: idx < 5,
      })),
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    });

    console.log('Leaderboard attempts populated successfully.');
    console.log('DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    
    // Close Connection
    await mongoose.connection.close();
    console.log('Connection closed cleanly.');
  } catch (error) {
    console.error('Error during seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
