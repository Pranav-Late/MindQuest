/**
 * Verified predefined question banks and deterministic scoring/tracking
 * helpers for Math Meteor (MindQuest).
 *
 * Baseline (Set A) and Follow-up (Set B) contain distinct, cognitively
 * equivalent problems with verified answers and plausible distractors.
 * No external APIs or generative models are used.
 */

export const MATH_METEOR_CONFIG = {
  gameId: 'math-meteor',
  title: 'Math Meteor',
  durationSeconds: 60,
  pointsPerCorrect: 10,
  correctDelayMs: 360,
  incorrectDelayMs: 1250,
  difficulties: {
    easy: {
      id: 'easy',
      label: 'Easy',
      subtitle: 'Single-operation calculations',
      description: 'Addition, subtraction, multiplication, clean division, and simple missing operators.',
      focusTag: 'Foundational Fluency',
    },
    medium: {
      id: 'medium',
      label: 'Medium',
      subtitle: 'Two-step calculations',
      description: 'Order of operations, parentheses, missing values, and multi-step arithmetic.',
      focusTag: 'Working Memory & Order',
    },
    hard: {
      id: 'hard',
      label: 'Hard',
      subtitle: 'Mixed operations & reasoning',
      description: 'Nested steps, missing operators, squares, and numerical balance equations.',
      focusTag: 'Numerical Reasoning',
    },
  },
};

// Helper to keep question definitions concise and readable
const q = (id, prompt, answer, options, type, explanation, isOperator = false) => ({
  id,
  prompt,
  answer,
  options,
  type,
  explanation,
  isOperator,
});

export const PRACTICE_BANKS = {
  easy: [
    q('ep-1', '14 + 9 = ?', '23', ['21', '22', '23', '25'], 'Single Operation', '14 + 9 = 23'),
    q('ep-2', '8 × 6 = ?', '48', ['42', '46', '48', '54'], 'Single Operation', '8 × 6 = 48'),
    q('ep-3', '15 ? 5 = 3', '÷', ['+', '−', '×', '÷'], 'Missing Operator', '15 ÷ 5 = 3', true),
  ],
  medium: [
    q('mp-1', '6 + 4 × 3 = ?', '18', ['18', '24', '30', '16'], 'Two-Step Order', 'Multiply first: 4 × 3 = 12, then 6 + 12 = 18'),
    q('mp-2', '(18 − 6) ÷ 3 = ?', '4', ['3', '4', '6', '16'], 'Two-Step Order', 'Parentheses first: 12 ÷ 3 = 4'),
    q('mp-3', '9 × ? = 63', '7', ['6', '7', '8', '9'], 'Missing Number', '63 ÷ 9 = 7'),
  ],
  hard: [
    q('hp-1', '4 × (5 + 3) − 9 = ?', '23', ['19', '23', '27', '32'], 'Multi-Step', '4 × 8 = 32, then 32 − 9 = 23'),
    q('hp-2', '36 ? 6 + 4 = 10', '÷', ['+', '−', '×', '÷'], 'Missing Operator', '36 ÷ 6 = 6, and 6 + 4 = 10', true),
    q('hp-3', '(? ÷ 5) × 4 = 28', '35', ['25', '30', '35', '40'], 'Numerical Balance', '28 ÷ 4 = 7, and 7 × 5 = 35'),
  ],
};

/**
 * Set A — Baseline assessment question banks (32 verified items per difficulty)
 */
const BASELINE_BANKS = {
  easy: [
    q('ea-01', '12 + 15 = ?', '27', ['25', '27', '28', '29'], 'Addition', '12 + 15 = 27'),
    q('ea-02', '34 − 16 = ?', '18', ['16', '18', '20', '22'], 'Subtraction', '34 − 16 = 18'),
    q('ea-03', '7 × 5 = ?', '35', ['30', '32', '35', '40'], 'Multiplication', '7 × 5 = 35'),
    q('ea-04', '36 ÷ 6 = ?', '6', ['4', '5', '6', '7'], 'Division', '36 ÷ 6 = 6'),
    q('ea-05', '19 + 14 = ?', '33', ['31', '32', '33', '34'], 'Addition', '19 + 14 = 33'),
    q('ea-06', '9 ? 4 = 13', '+', ['+', '−', '×', '÷'], 'Missing Operator', '9 + 4 = 13', true),
    q('ea-07', '48 − 19 = ?', '29', ['27', '29', '31', '39'], 'Subtraction', '48 − 19 = 29'),
    q('ea-08', '8 × 4 = ?', '32', ['28', '32', '34', '36'], 'Multiplication', '8 × 4 = 32'),
    q('ea-09', '45 ÷ 5 = ?', '9', ['7', '8', '9', '10'], 'Division', '45 ÷ 5 = 9'),
    q('ea-10', '26 + 17 = ?', '43', ['41', '42', '43', '44'], 'Addition', '26 + 17 = 43'),
    q('ea-11', '63 − 25 = ?', '38', ['36', '38', '40', '42'], 'Subtraction', '63 − 25 = 38'),
    q('ea-12', '12 ? 3 = 4', '÷', ['+', '−', '×', '÷'], 'Missing Operator', '12 ÷ 3 = 4', true),
    q('ea-13', '9 × 6 = ?', '54', ['48', '52', '54', '56'], 'Multiplication', '9 × 6 = 54'),
    q('ea-14', '56 ÷ 8 = ?', '7', ['6', '7', '8', '9'], 'Division', '56 ÷ 8 = 7'),
    q('ea-15', '38 + 24 = ?', '62', ['52', '60', '62', '64'], 'Addition', '38 + 24 = 62'),
    q('ea-16', '70 − 28 = ?', '42', ['38', '42', '44', '48'], 'Subtraction', '70 − 28 = 42'),
    q('ea-17', '7 × 8 = ?', '56', ['54', '56', '58', '64'], 'Multiplication', '7 × 8 = 56'),
    q('ea-18', '6 ? 7 = 42', '×', ['+', '−', '×', '÷'], 'Missing Operator', '6 × 7 = 42', true),
    q('ea-19', '42 ÷ 7 = ?', '6', ['5', '6', '7', '8'], 'Division', '42 ÷ 7 = 6'),
    q('ea-20', '27 + 29 = ?', '56', ['54', '56', '58', '66'], 'Addition', '27 + 29 = 56'),
    q('ea-21', '54 − 27 = ?', '27', ['25', '27', '29', '37'], 'Subtraction', '54 − 27 = 27'),
    q('ea-22', '9 × 9 = ?', '81', ['72', '79', '81', '89'], 'Multiplication', '9 × 9 = 81'),
    q('ea-23', '64 ÷ 8 = ?', '8', ['6', '7', '8', '9'], 'Division', '64 ÷ 8 = 8'),
    q('ea-24', '20 ? 11 = 9', '−', ['+', '−', '×', '÷'], 'Missing Operator', '20 − 11 = 9', true),
    q('ea-25', '44 + 19 = ?', '63', ['61', '62', '63', '65'], 'Addition', '44 + 19 = 63'),
    q('ea-26', '81 − 36 = ?', '45', ['43', '45', '47', '55'], 'Subtraction', '81 − 36 = 45'),
    q('ea-27', '6 × 9 = ?', '54', ['45', '52', '54', '58'], 'Multiplication', '6 × 9 = 54'),
    q('ea-28', '72 ÷ 9 = ?', '8', ['6', '7', '8', '9'], 'Division', '72 ÷ 9 = 8'),
    q('ea-29', '18 + 37 = ?', '55', ['53', '55', '57', '65'], 'Addition', '18 + 37 = 55'),
    q('ea-30', '92 − 45 = ?', '47', ['45', '47', '49', '57'], 'Subtraction', '92 − 45 = 47'),
    q('ea-31', '8 × 8 = ?', '64', ['56', '62', '64', '72'], 'Multiplication', '8 × 8 = 64'),
    q('ea-32', '54 ÷ 6 = ?', '9', ['7', '8', '9', '10'], 'Division', '54 ÷ 6 = 9'),
  ],

  medium: [
    q('ma-01', '8 + 5 × 4 = ?', '28', ['28', '32', '52', '24'], 'Two-Step Order', '5 × 4 = 20, then 8 + 20 = 28'),
    q('ma-02', '(12 + 8) ÷ 4 = ?', '5', ['4', '5', '14', '6'], 'Two-Step Order', '20 ÷ 4 = 5'),
    q('ma-03', '35 − 6 × 3 = ?', '17', ['17', '23', '87', '19'], 'Two-Step Order', '6 × 3 = 18, then 35 − 18 = 17'),
    q('ma-04', '? + 18 = 45', '27', ['23', '25', '27', '29'], 'Missing Number', '45 − 18 = 27'),
    q('ma-05', '48 ÷ 6 + 9 = ?', '17', ['15', '16', '17', '19'], 'Two-Step Order', '48 ÷ 6 = 8, then 8 + 9 = 17'),
    q('ma-06', '42 ? 7 + 5 = 11', '÷', ['+', '−', '×', '÷'], 'Missing Operator', '42 ÷ 7 = 6, then 6 + 5 = 11', true),
    q('ma-07', '(24 − 9) × 3 = ?', '45', ['35', '42', '45', '48'], 'Two-Step Order', '15 × 3 = 45'),
    q('ma-08', '7 × ? = 56', '8', ['6', '7', '8', '9'], 'Missing Number', '56 ÷ 7 = 8'),
    q('ma-09', '54 − 24 ÷ 4 = ?', '48', ['7', '46', '48', '50'], 'Two-Step Order', '24 ÷ 4 = 6, then 54 − 6 = 48'),
    q('ma-10', '9 × 4 − 11 = ?', '25', ['23', '25', '27', '29'], 'Two-Step Order', '36 − 11 = 25'),
    q('ma-11', '(15 + 9) ÷ 6 = ?', '4', ['3', '4', '6', '16'], 'Two-Step Order', '24 ÷ 6 = 4'),
    q('ma-12', '12 + 4 ? 5 = 32', '×', ['+', '−', '×', '÷'], 'Missing Operator', '4 × 5 = 20, then 12 + 20 = 32', true),
    q('ma-13', '60 − ? = 23', '37', ['33', '35', '37', '43'], 'Missing Number', '60 − 23 = 37'),
    q('ma-14', '36 ÷ 4 + 14 = ?', '23', ['21', '22', '23', '25'], 'Two-Step Order', '9 + 14 = 23'),
    q('ma-15', '6 × (5 + 4) = ?', '54', ['34', '48', '54', '60'], 'Two-Step Order', '6 × 9 = 54'),
    q('ma-16', '72 ÷ ? = 8', '9', ['7', '8', '9', '12'], 'Missing Number', '72 ÷ 8 = 9'),
    q('ma-17', '19 + 7 × 3 = ?', '40', ['38', '40', '42', '78'], 'Two-Step Order', '21 + 19 = 40'),
    q('ma-18', '50 − 8 × 5 = ?', '10', ['10', '15', '20', '210'], 'Two-Step Order', '50 − 40 = 10'),
    q('ma-19', '64 ÷ 8 × 4 = ?', '32', ['2', '16', '28', '32'], 'Two-Step Order', '8 × 4 = 32'),
    q('ma-20', '28 ? 9 − 7 = 30', '+', ['+', '−', '×', '÷'], 'Missing Operator', '28 + 9 − 7 = 30', true),
    q('ma-21', '5 × ? + 6 = 41', '7', ['5', '6', '7', '8'], 'Missing Number', '41 − 6 = 35, and 35 ÷ 5 = 7'),
    q('ma-22', '(31 − 13) ÷ 3 = ?', '6', ['4', '6', '8', '9'], 'Two-Step Order', '18 ÷ 3 = 6'),
    q('ma-23', '11 × 6 − 18 = ?', '48', ['44', '46', '48', '52'], 'Two-Step Order', '66 − 18 = 48'),
    q('ma-24', '81 ÷ 9 + 16 = ?', '25', ['23', '24', '25', '27'], 'Two-Step Order', '9 + 16 = 25'),
    q('ma-25', '4 × (14 − 5) = ?', '36', ['32', '36', '40', '51'], 'Two-Step Order', '4 × 9 = 36'),
    q('ma-26', '45 − 21 ÷ 3 = ?', '38', ['8', '36', '38', '40'], 'Two-Step Order', '21 ÷ 3 = 7, then 45 − 7 = 38'),
    q('ma-27', '88 − 35 ? 20 = 33', '−', ['+', '−', '×', '÷'], 'Missing Operator', '88 − 35 − 20 = 33', true),
    q('ma-28', '6 × ? − 8 = 40', '8', ['6', '7', '8', '9'], 'Missing Number', '40 + 8 = 48, and 48 ÷ 6 = 8'),
    q('ma-29', '(17 + 18) ÷ 7 = ?', '5', ['4', '5', '6', '7'], 'Two-Step Order', '35 ÷ 7 = 5'),
    q('ma-30', '13 + 9 × 3 = ?', '40', ['36', '39', '40', '66'], 'Two-Step Order', '27 + 13 = 40'),
    q('ma-31', '90 ÷ 6 − 7 = ?', '8', ['6', '8', '9', '11'], 'Two-Step Order', '15 − 7 = 8'),
    q('ma-32', '7 × 8 − 19 = ?', '37', ['35', '37', '39', '41'], 'Two-Step Order', '56 − 19 = 37'),
  ],

  hard: [
    q('ha-01', '14 × 6 − 18 ÷ 3 = ?', '78', ['72', '76', '78', '80'], 'Multi-Step', '84 − 6 = 78'),
    q('ha-02', '120 ÷ (3 × 4) + 17 = ?', '27', ['25', '27', '29', '37'], 'Nested Order', '120 ÷ 12 = 10, then 10 + 17 = 27'),
    q('ha-03', '3 × (? + 7) = 63', '14', ['12', '14', '16', '18'], 'Numerical Balance', '63 ÷ 3 = 21, and 21 − 7 = 14'),
    q('ha-04', '96 ? 8 − 5 = 7', '÷', ['+', '−', '×', '÷'], 'Missing Operator', '96 ÷ 8 = 12, then 12 − 5 = 7', true),
    q('ha-05', '12² − 44 = ?', '100', ['96', '100', '104', '112'], 'Powers & Diff', '144 − 44 = 100'),
    q('ha-06', '48 ÷ 6 × (2 + 5) = ?', '56', ['48', '52', '56', '64'], 'Nested Order', '8 × 7 = 56'),
    q('ha-07', '(? − 6) × 4 = 52', '19', ['17', '19', '20', '21'], 'Numerical Balance', '52 ÷ 4 = 13, and 13 + 6 = 19'),
    q('ha-08', '15 × 4 + 27 ÷ 9 = ?', '63', ['61', '63', '65', '69'], 'Multi-Step', '60 + 3 = 63'),
    q('ha-09', '11² − 19 × 2 = ?', '83', ['81', '83', '85', '87'], 'Mixed Reasoning', '121 − 38 = 83'),
    q('ha-10', '72 ÷ 8 ? 6 = 54', '×', ['+', '−', '×', '÷'], 'Missing Operator', '9 × 6 = 54', true),
    q('ha-11', '85 − (9 × 7 − 12) = ?', '34', ['30', '34', '36', '38'], 'Nested Order', '63 − 12 = 51, then 85 − 51 = 34'),
    q('ha-12', '4 × ? + 3 × 5 = 47', '8', ['7', '8', '9', '10'], 'Numerical Balance', '47 − 15 = 32, and 32 ÷ 4 = 8'),
    q('ha-13', '9² + 48 ÷ 6 = ?', '89', ['85', '87', '89', '91'], 'Mixed Reasoning', '81 + 8 = 89'),
    q('ha-14', '(140 − 28) ÷ 14 = ?', '8', ['6', '7', '8', '9'], 'Multi-Step', '112 ÷ 14 = 8'),
    q('ha-15', '18 + 6 × 7 − 24 = ?', '36', ['32', '34', '36', '38'], 'Multi-Step', '18 + 42 − 24 = 36'),
    q('ha-16', '7 × 9 ? 15 = 48', '−', ['+', '−', '×', '÷'], 'Missing Operator', '63 − 15 = 48', true),
    q('ha-17', '(? ÷ 4) × 5 = 45', '36', ['28', '32', '36', '40'], 'Numerical Balance', '45 ÷ 5 = 9, and 9 × 4 = 36'),
    q('ha-18', '13 × 5 − 36 ÷ 4 = ?', '56', ['52', '54', '56', '58'], 'Multi-Step', '65 − 9 = 56'),
    q('ha-19', '6³ ÷ 12 = ?', '18', ['16', '18', '20', '24'], 'Powers & Ratio', '216 ÷ 12 = 18'),
    q('ha-20', '100 − 4 × (8 + 6) = ?', '44', ['40', '44', '48', '52'], 'Nested Order', '100 − 56 = 44'),
    q('ha-21', '56 ÷ (11 − 4) × 9 = ?', '72', ['64', '70', '72', '81'], 'Nested Order', '8 × 9 = 72'),
    q('ha-22', '16 × 3 ? 18 = 66', '+', ['+', '−', '×', '÷'], 'Missing Operator', '48 + 18 = 66', true),
    q('ha-23', '2 × ? − 11 = 3 × 7', '16', ['14', '15', '16', '18'], 'Numerical Balance', '2 × ? = 21 + 11 = 32, so ? = 16'),
    q('ha-24', '13² − 29 = ?', '140', ['136', '138', '140', '144'], 'Powers & Diff', '169 − 29 = 140'),
    q('ha-25', '96 ÷ 6 + 7 × 5 = ?', '51', ['49', '51', '53', '55'], 'Multi-Step', '16 + 35 = 51'),
    q('ha-26', '5 × (22 − 14) + 19 = ?', '59', ['54', '59', '61', '64'], 'Nested Order', '40 + 19 = 59'),
    q('ha-27', '(84 ÷ 7) × (15 − 9) = ?', '72', ['66', '70', '72', '78'], 'Nested Order', '12 × 6 = 72'),
    q('ha-28', '144 ? 12 + 13 = 25', '÷', ['+', '−', '×', '÷'], 'Missing Operator', '144 ÷ 12 = 12, then 12 + 13 = 25', true),
    q('ha-29', '17 × 4 − 23 = ?', '45', ['41', '43', '45', '47'], 'Multi-Step', '68 − 23 = 45'),
    q('ha-30', '8² + 6² = ?', '100', ['96', '98', '100', '104'], 'Mixed Reasoning', '64 + 36 = 100'),
    q('ha-31', '(? + 12) ÷ 3 = 11', '21', ['18', '21', '24', '27'], 'Numerical Balance', '33 − 12 = 21'),
    q('ha-32', '108 ÷ 9 × 6 − 14 = ?', '58', ['54', '56', '58', '62'], 'Multi-Step', '72 − 14 = 58'),
  ],
};

/**
 * Set B — Follow-up assessment question banks (32 distinct, equivalent verified items)
 */
const FOLLOWUP_BANKS = {
  easy: [
    q('eb-01', '13 + 16 = ?', '29', ['27', '28', '29', '31'], 'Addition', '13 + 16 = 29'),
    q('eb-02', '37 − 18 = ?', '19', ['17', '19', '21', '23'], 'Subtraction', '37 − 18 = 19'),
    q('eb-03', '6 × 7 = ?', '42', ['36', '40', '42', '48'], 'Multiplication', '6 × 7 = 42'),
    q('eb-04', '32 ÷ 8 = ?', '4', ['3', '4', '5', '6'], 'Division', '32 ÷ 8 = 4'),
    q('eb-05', '17 + 15 = ?', '32', ['30', '32', '33', '34'], 'Addition', '17 + 15 = 32'),
    q('eb-06', '8 ? 5 = 40', '×', ['+', '−', '×', '÷'], 'Missing Operator', '8 × 5 = 40', true),
    q('eb-07', '52 − 17 = ?', '35', ['33', '35', '37', '45'], 'Subtraction', '52 − 17 = 35'),
    q('eb-08', '9 × 4 = ?', '36', ['32', '34', '36', '38'], 'Multiplication', '9 × 4 = 36'),
    q('eb-09', '40 ÷ 5 = ?', '8', ['6', '7', '8', '9'], 'Division', '40 ÷ 5 = 8'),
    q('eb-10', '29 + 16 = ?', '45', ['43', '44', '45', '47'], 'Addition', '29 + 16 = 45'),
    q('eb-11', '61 − 24 = ?', '37', ['35', '37', '39', '47'], 'Subtraction', '61 − 24 = 37'),
    q('eb-12', '14 ? 6 = 8', '−', ['+', '−', '×', '÷'], 'Missing Operator', '14 − 6 = 8', true),
    q('eb-13', '7 × 7 = ?', '49', ['42', '47', '49', '56'], 'Multiplication', '7 × 7 = 49'),
    q('eb-14', '48 ÷ 6 = ?', '8', ['6', '7', '8', '9'], 'Division', '48 ÷ 6 = 8'),
    q('eb-15', '36 + 27 = ?', '63', ['61', '62', '63', '65'], 'Addition', '36 + 27 = 63'),
    q('eb-16', '74 − 29 = ?', '45', ['43', '45', '47', '55'], 'Subtraction', '74 − 29 = 45'),
    q('eb-17', '8 × 6 = ?', '48', ['42', '46', '48', '54'], 'Multiplication', '8 × 6 = 48'),
    q('eb-18', '18 ? 6 = 3', '÷', ['+', '−', '×', '÷'], 'Missing Operator', '18 ÷ 6 = 3', true),
    q('eb-19', '63 ÷ 9 = ?', '7', ['6', '7', '8', '9'], 'Division', '63 ÷ 9 = 7'),
    q('eb-20', '25 + 38 = ?', '63', ['61', '62', '63', '65'], 'Addition', '25 + 38 = 63'),
    q('eb-21', '57 − 28 = ?', '29', ['27', '29', '31', '39'], 'Subtraction', '57 − 28 = 29'),
    q('eb-22', '9 × 7 = ?', '63', ['56', '61', '63', '69'], 'Multiplication', '9 × 7 = 63'),
    q('eb-23', '54 ÷ 9 = ?', '6', ['5', '6', '7', '8'], 'Division', '54 ÷ 9 = 6'),
    q('eb-24', '11 ? 7 = 18', '+', ['+', '−', '×', '÷'], 'Missing Operator', '11 + 7 = 18', true),
    q('eb-25', '46 + 18 = ?', '64', ['62', '63', '64', '66'], 'Addition', '46 + 18 = 64'),
    q('eb-26', '83 − 37 = ?', '46', ['44', '46', '48', '56'], 'Subtraction', '83 − 37 = 46'),
    q('eb-27', '8 × 9 = ?', '72', ['63', '68', '72', '76'], 'Multiplication', '8 × 9 = 72'),
    q('eb-28', '56 ÷ 7 = ?', '8', ['6', '7', '8', '9'], 'Division', '56 ÷ 7 = 8'),
    q('eb-29', '22 + 39 = ?', '61', ['59', '60', '61', '63'], 'Addition', '22 + 39 = 61'),
    q('eb-30', '94 − 47 = ?', '47', ['45', '47', '49', '57'], 'Subtraction', '94 − 47 = 47'),
    q('eb-31', '7 × 9 = ?', '63', ['54', '61', '63', '72'], 'Multiplication', '7 × 9 = 63'),
    q('eb-32', '48 ÷ 8 = ?', '6', ['5', '6', '7', '8'], 'Division', '48 ÷ 8 = 6'),
  ],

  medium: [
    q('mb-01', '9 + 6 × 4 = ?', '33', ['29', '33', '36', '60'], 'Two-Step Order', '6 × 4 = 24, then 9 + 24 = 33'),
    q('mb-02', '(14 + 10) ÷ 6 = ?', '4', ['3', '4', '6', '15'], 'Two-Step Order', '24 ÷ 6 = 4'),
    q('mb-03', '41 − 7 × 3 = ?', '20', ['20', '24', '26', '102'], 'Two-Step Order', '7 × 3 = 21, then 41 − 21 = 20'),
    q('mb-04', '? + 23 = 52', '29', ['27', '28', '29', '31'], 'Missing Number', '52 − 23 = 29'),
    q('mb-05', '56 ÷ 7 + 11 = ?', '19', ['17', '18', '19', '21'], 'Two-Step Order', '56 ÷ 7 = 8, then 8 + 11 = 19'),
    q('mb-06', '48 ? 6 + 4 = 12', '÷', ['+', '−', '×', '÷'], 'Missing Operator', '48 ÷ 6 = 8, then 8 + 4 = 12', true),
    q('mb-07', '(26 − 8) × 2 = ?', '36', ['32', '34', '36', '40'], 'Two-Step Order', '18 × 2 = 36'),
    q('mb-08', '8 × ? = 72', '9', ['7', '8', '9', '10'], 'Missing Number', '72 ÷ 8 = 9'),
    q('mb-09', '62 − 28 ÷ 4 = ?', '55', ['8', '53', '55', '57'], 'Two-Step Order', '28 ÷ 4 = 7, then 62 − 7 = 55'),
    q('mb-10', '8 × 5 − 13 = ?', '27', ['25', '27', '29', '31'], 'Two-Step Order', '40 − 13 = 27'),
    q('mb-11', '(18 + 12) ÷ 5 = ?', '6', ['4', '5', '6', '8'], 'Two-Step Order', '30 ÷ 5 = 6'),
    q('mb-12', '15 + 3 ? 6 = 33', '×', ['+', '−', '×', '÷'], 'Missing Operator', '3 × 6 = 18, then 15 + 18 = 33', true),
    q('mb-13', '70 − ? = 28', '42', ['38', '40', '42', '44'], 'Missing Number', '70 − 28 = 42'),
    q('mb-14', '45 ÷ 5 + 16 = ?', '25', ['23', '24', '25', '27'], 'Two-Step Order', '9 + 16 = 25'),
    q('mb-15', '7 × (4 + 4) = ?', '56', ['32', '48', '56', '64'], 'Two-Step Order', '7 × 8 = 56'),
    q('mb-16', '63 ÷ ? = 7', '9', ['6', '7', '8', '9'], 'Missing Number', '63 ÷ 7 = 9'),
    q('mb-17', '17 + 8 × 3 = ?', '41', ['39', '41', '43', '75'], 'Two-Step Order', '24 + 17 = 41'),
    q('mb-18', '55 − 7 × 6 = ?', '13', ['11', '13', '15', '17'], 'Two-Step Order', '55 − 42 = 13'),
    q('mb-19', '72 ÷ 9 × 5 = ?', '40', ['35', '38', '40', '45'], 'Two-Step Order', '8 × 5 = 40'),
    q('mb-20', '31 ? 8 − 9 = 30', '+', ['+', '−', '×', '÷'], 'Missing Operator', '31 + 8 − 9 = 30', true),
    q('mb-21', '4 × ? + 7 = 39', '8', ['6', '7', '8', '9'], 'Missing Number', '39 − 7 = 32, and 32 ÷ 4 = 8'),
    q('mb-22', '(35 − 11) ÷ 4 = ?', '6', ['4', '5', '6', '8'], 'Two-Step Order', '24 ÷ 4 = 6'),
    q('mb-23', '12 × 5 − 19 = ?', '41', ['39', '41', '43', '45'], 'Two-Step Order', '60 − 19 = 41'),
    q('mb-24', '64 ÷ 8 + 19 = ?', '27', ['25', '26', '27', '29'], 'Two-Step Order', '8 + 19 = 27'),
    q('mb-25', '5 × (13 − 4) = ?', '45', ['40', '42', '45', '48'], 'Two-Step Order', '5 × 9 = 45'),
    q('mb-26', '51 − 27 ÷ 3 = ?', '42', ['8', '40', '42', '44'], 'Two-Step Order', '27 ÷ 3 = 9, then 51 − 9 = 42'),
    q('mb-27', '92 − 34 ? 22 = 36', '−', ['+', '−', '×', '÷'], 'Missing Operator', '92 − 34 − 22 = 36', true),
    q('mb-28', '7 × ? − 6 = 43', '7', ['5', '6', '7', '8'], 'Missing Number', '43 + 6 = 49, and 49 ÷ 7 = 7'),
    q('mb-29', '(21 + 19) ÷ 8 = ?', '5', ['4', '5', '6', '8'], 'Two-Step Order', '40 ÷ 8 = 5'),
    q('mb-30', '16 + 7 × 4 = ?', '44', ['40', '42', '44', '92'], 'Two-Step Order', '28 + 16 = 44'),
    q('mb-31', '84 ÷ 6 − 5 = ?', '9', ['7', '8', '9', '11'], 'Two-Step Order', '14 − 5 = 9'),
    q('mb-32', '6 × 9 − 17 = ?', '37', ['35', '37', '39', '41'], 'Two-Step Order', '54 − 17 = 37'),
  ],

  hard: [
    q('hb-01', '15 × 6 − 24 ÷ 4 = ?', '84', ['78', '82', '84', '86'], 'Multi-Step', '90 − 6 = 84'),
    q('hb-02', '140 ÷ (2 × 5) + 19 = ?', '33', ['29', '31', '33', '35'], 'Nested Order', '140 ÷ 10 = 14, then 14 + 19 = 33'),
    q('hb-03', '4 × (? + 5) = 68', '12', ['10', '11', '12', '14'], 'Numerical Balance', '68 ÷ 4 = 17, and 17 − 5 = 12'),
    q('hb-04', '84 ? 7 − 4 = 8', '÷', ['+', '−', '×', '÷'], 'Missing Operator', '84 ÷ 7 = 12, then 12 − 4 = 8', true),
    q('hb-05', '11² − 31 = ?', '90', ['86', '88', '90', '94'], 'Powers & Diff', '121 − 31 = 90'),
    q('hb-06', '54 ÷ 6 × (3 + 4) = ?', '63', ['56', '60', '63', '68'], 'Nested Order', '9 × 7 = 63'),
    q('hb-07', '(? − 8) × 5 = 65', '21', ['19', '20', '21', '23'], 'Numerical Balance', '65 ÷ 5 = 13, and 13 + 8 = 21'),
    q('hb-08', '16 × 4 + 32 ÷ 8 = ?', '68', ['64', '66', '68', '72'], 'Multi-Step', '64 + 4 = 68'),
    q('hb-09', '12² − 17 × 2 = ?', '110', ['106', '108', '110', '114'], 'Mixed Reasoning', '144 − 34 = 110'),
    q('hb-10', '63 ÷ 7 ? 5 = 45', '×', ['+', '−', '×', '÷'], 'Missing Operator', '9 × 5 = 45', true),
    q('hb-11', '90 − (8 × 7 − 11) = ?', '45', ['41', '43', '45', '47'], 'Nested Order', '56 − 11 = 45, then 90 − 45 = 45'),
    q('hb-12', '5 × ? + 4 × 6 = 54', '6', ['5', '6', '7', '8'], 'Numerical Balance', '54 − 24 = 30, and 30 ÷ 5 = 6'),
    q('hb-13', '8² + 56 ÷ 7 = ?', '72', ['68', '70', '72', '76'], 'Mixed Reasoning', '64 + 8 = 72'),
    q('hb-14', '(156 − 24) ÷ 12 = ?', '11', ['9', '10', '11', '12'], 'Multi-Step', '132 ÷ 12 = 11'),
    q('hb-15', '22 + 5 × 8 − 27 = ?', '35', ['31', '33', '35', '37'], 'Multi-Step', '22 + 40 − 27 = 35'),
    q('hb-16', '8 × 8 ? 19 = 45', '−', ['+', '−', '×', '÷'], 'Missing Operator', '64 − 19 = 45', true),
    q('hb-17', '(? ÷ 5) × 6 = 48', '40', ['30', '35', '40', '45'], 'Numerical Balance', '48 ÷ 6 = 8, and 8 × 5 = 40'),
    q('hb-18', '14 × 5 − 42 ÷ 6 = ?', '63', ['59', '61', '63', '65'], 'Multi-Step', '70 − 7 = 63'),
    q('hb-19', '4³ ÷ 8 = ?', '8', ['6', '8', '10', '12'], 'Powers & Ratio', '64 ÷ 8 = 8'),
    q('hb-20', '110 − 5 × (7 + 6) = ?', '45', ['40', '45', '50', '55'], 'Nested Order', '110 − 65 = 45'),
    q('hb-21', '48 ÷ (13 − 5) × 8 = ?', '48', ['40', '44', '48', '54'], 'Nested Order', '6 × 8 = 48'),
    q('hb-22', '15 × 4 ? 17 = 77', '+', ['+', '−', '×', '÷'], 'Missing Operator', '60 + 17 = 77', true),
    q('hb-23', '3 × ? − 9 = 4 × 6', '11', ['9', '10', '11', '12'], 'Numerical Balance', '3 × ? = 24 + 9 = 33, so ? = 11'),
    q('hb-24', '14² − 36 = ?', '160', ['154', '158', '160', '164'], 'Powers & Diff', '196 − 36 = 160'),
    q('hb-25', '84 ÷ 6 + 6 × 7 = ?', '56', ['52', '54', '56', '58'], 'Multi-Step', '14 + 42 = 56'),
    q('hb-26', '6 × (19 − 12) + 18 = ?', '60', ['54', '58', '60', '64'], 'Nested Order', '42 + 18 = 60'),
    q('hb-27', '(72 ÷ 6) × (14 − 8) = ?', '72', ['66', '70', '72', '76'], 'Nested Order', '12 × 6 = 72'),
    q('hb-28', '132 ? 11 + 14 = 26', '÷', ['+', '−', '×', '÷'], 'Missing Operator', '132 ÷ 11 = 12, then 12 + 14 = 26', true),
    q('hb-29', '18 × 4 − 25 = ?', '47', ['43', '45', '47', '49'], 'Multi-Step', '72 − 25 = 47'),
    q('hb-30', '9² + 4² = ?', '97', ['93', '95', '97', '99'], 'Mixed Reasoning', '81 + 16 = 97'),
    q('hb-31', '(? + 15) ÷ 4 = 9', '21', ['19', '21', '23', '25'], 'Numerical Balance', '36 − 15 = 21'),
    q('hb-32', '96 ÷ 8 × 5 − 17 = ?', '43', ['39', '41', '43', '47'], 'Multi-Step', '60 − 17 = 43'),
  ],
};

function shuffleDeterministic(list, seed) {
  const arr = list.slice();
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getQuestionBank(difficulty, isBaseline, attemptIndex = 0) {
  const source = isBaseline ? BASELINE_BANKS[difficulty] : FOLLOWUP_BANKS[difficulty];
  if (!source) return [];
  // Keep operator order logical (+ − × ÷) while shuffling numeric options per attempt
  const seed = isBaseline ? 101 + difficulty.length : 407 + attemptIndex * 73;
  const ordered = isBaseline ? source.slice() : shuffleDeterministic(source, seed);
  return ordered.map((item, idx) => ({
    ...item,
    options: item.isOperator
      ? ['+', '−', '×', '÷']
      : shuffleDeterministic(item.options, seed + idx * 31),
  }));
}

export function getStorageKey(user, difficulty) {
  const userKey = (user?.id || user?.email || user?.name || 'guest')
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_');
  return `mindquest:${MATH_METEOR_CONFIG.gameId}:${userKey}:${difficulty}`;
}

export function loadPerformanceStats(user, difficulty) {
  try {
    const raw = window.localStorage.getItem(getStorageKey(user, difficulty));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function recordPerformanceResult(user, difficulty, sessionResult) {
  const existing = loadPerformanceStats(user, difficulty);
  const attempts = (existing?.attempts || 0) + 1;
  const summary = {
    score: sessionResult.score,
    accuracy: sessionResult.accuracy,
    avgResponseTimeMs: sessionResult.avgResponseTimeMs,
    correct: sessionResult.correct,
    incorrect: sessionResult.incorrect,
    attempted: sessionResult.attempted,
    bestStreak: sessionResult.bestStreak,
    difficulty,
    sessionType: sessionResult.sessionType,
    completedAt: sessionResult.completedAt,
  };

  const updated = {
    gameId: MATH_METEOR_CONFIG.gameId,
    difficulty,
    attempts,
    highestScore: Math.max(existing?.highestScore || 0, sessionResult.score),
    baseline: existing?.baseline || summary,
    latest: summary,
    history: [...(existing?.history || []).slice(-19), summary],
  };

  try {
    window.localStorage.setItem(getStorageKey(user, difficulty), JSON.stringify(updated));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }

  return updated;
}

export function computeDeltas(baseline, latest) {
  if (!baseline || !latest) return null;
  return {
    scoreDelta: latest.score - baseline.score,
    accuracyDelta: latest.accuracy - baseline.accuracy,
    responseTimeDeltaMs: latest.avgResponseTimeMs - baseline.avgResponseTimeMs,
  };
}
