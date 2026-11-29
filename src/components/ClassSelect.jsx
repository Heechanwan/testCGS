import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SCHOOLS, SCHOOL_IDS } from '../schoolsConfig';
import { useLanguage } from '../i18nUtils';

function ClassSelect({ palette, onSelectPalette, ThemeSelector }) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="centered home-card"
    >
      <div className="brand-badge">{t.homeBadge}</div>
      <h1 className="hero-title">{t.homeTitle}</h1>
      <p className="hero-subtitle">{t.homeSubtitle}</p>

      <div className="school-grid">
        {SCHOOL_IDS.map((schoolId, index) => {
          const school = SCHOOLS[schoolId];
          return (
            <motion.button
              key={school.id}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              onClick={() => navigate(`/name/${school.id}`)}
              className="school-card-btn"
            >
              <span className="school-card-title">{school.name}</span>
              <span className="school-card-meta">
                {school.groups.length} {t.classesCountSuffix}
              </span>
            </motion.button>
          );
        })}
      </div>

      <div className="home-divider" />

      <button
        type="button"
        onClick={() => navigate('/admin')}
        className="btn-info admin-entry-btn"
      >
        {t.adminPanelBtn}
      </button>

      {ThemeSelector && (
        <ThemeSelector currentTheme={palette} onSelect={onSelectPalette} />
      )}
    </motion.div>
  );
}

export default ClassSelect;
