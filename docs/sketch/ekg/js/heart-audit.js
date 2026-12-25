// What the 3D heart was measured against. "key" is the value written by tools/heart/bake_mesh.py into assets/heart3d.json.
const UKB = ['UK Biobank MRI, 2021', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7788733/'], ECHO = ['Echo reference values', 'https://www.echopedia.org/wiki/Normal_Values_of_TTE'], EP = ['StatPearls, EP study', 'https://www.ncbi.nlm.nih.gov/books/NBK560784/'], LEM = ['Lemery 2007', 'https://pubmed.ncbi.nlm.nih.gov/17394455/'];
export const AUDIT = [
  { key: 'lvWall', what: 'Left ventricle, side wall', unit: 'mm', min: 6, max: 10, src: ECHO },
  { key: 'septum', what: 'Septum', unit: 'mm', min: 6, max: 10, src: ECHO },
  { key: 'rvWall', what: 'Right ventricle, free wall', unit: 'mm', min: 1, max: 5, src: ECHO },
  { key: 'band', what: 'Moderator band length', unit: 'mm', min: 11, max: 25, src: ['JACC Case Reports 2024', 'https://www.jacc.org/doi/10.1016/j.jaccas.2024.102647'] },
  { key: 'pa', what: 'Sinus node to AV node (PA interval)', unit: 'ms', min: 25, max: 55, src: EP },
  { key: 'laFirst', what: 'Wave reaches the left atrium', unit: 'ms', min: 18, max: 44, src: LEM },
  { key: 'mitral', what: 'Mitral valve opening, across', unit: 'mm', min: 21, max: 37, src: UKB },
  { key: 'tricuspid', what: 'Tricuspid valve opening, across', unit: 'mm', min: 22, max: 42, src: UKB },
];
export const HV = { what: 'His bundle to ventricles (HV interval)', unit: 'ms', value: 45, min: 35, max: 55, src: EP };
