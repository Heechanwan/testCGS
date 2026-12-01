export const SCHOOLS = {
  KAIZEN: {
    id: 'KAIZEN',
    name: 'KAIZEN',
    password: '1725',
    groups: ['Нубору', 'Даичи', 'Акира', 'Сетоши', '8кл', '9кл', '5-6кл'],
  },
  GLOBUS: {
    id: 'GLOBUS',
    name: 'GLOBUS',
    password: '4269',
    groups: ['Киото', 'Осака', 'Токио', 'Ёкохама', 'Авиценна', 'Гиппократы'],
  },
};

export const SCHOOL_IDS = Object.keys(SCHOOLS);
export const DEFAULT_QUESTIONS_COUNT = 15;
export const ANSWER_LETTERS = ['A', 'B', 'C', 'D'];

export const buildStudentDocId = (name, group) => {
  const safeName = name.trim().replace(/\s+/g, ' ').replace(/\//g, '-');
  return group ? `${safeName} (${group})` : safeName;
};

export const parseStudentDocId = (docId, fallbackData = {}) => {
  if (fallbackData.name) {
    return {
      name: fallbackData.name,
      group: fallbackData.group || '',
    };
  }
  const match = docId.match(/^(.*)\s\(([^)]+)\)$/);
  if (match) {
    return { name: match[1], group: match[2] };
  }
  return { name: docId, group: '' };
};
