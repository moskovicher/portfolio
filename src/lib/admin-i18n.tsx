'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type AdminLang = 'en' | 'he';

const dict = {
  en: {
    // shell
    adminTitle: 'Admin',
    dashboard: 'Dashboard',
    viewSite: 'View site',
    logout: 'Logout',
    loading: 'Loading…',
    // dashboard
    loadFailed: 'Failed to load dashboard data',
    work: 'Work',
    illustration: 'Illustration',
    shop: 'Shop',
    messages: 'Messages',
    workHint: 'Case studies, shown on the Work page',
    illustrationHint: 'Everything else, shown on the Illustration page',
    newItem: '+ New',
    reorder: '⠿ Reorder',
    edit: 'Edit',
    view: 'View ↗',
    published: 'Published',
    draft: 'Draft',
    nothingHere: 'Nothing here yet.',
    toggleFailed: 'Could not change the visibility. Please try again.',
    new: 'new',
    // messages
    noMessages: 'No messages yet.',
    reply: 'Reply',
    markRead: 'Mark as read',
    markUnread: 'Mark as unread',
    delete: 'Delete',
    deleteMessageTitle: 'Delete this message?',
    deleteMessageText: 'The message will be permanently deleted. This cannot be undone.',
    cancel: 'Cancel',
    messageFailed: 'Could not update the message. Please try again.',
    // reorder
    reorderWork: 'Reorder Work',
    reorderIllustration: 'Reorder Illustration',
    reorderHelpWork: 'Drag a project (or use the arrows) to set the order it appears on the Work page. Remember to save.',
    reorderHelpIllustration: 'Drag a project (or use the arrows) to set the order it appears on the Illustration page. Remember to save.',
    backToDashboard: '← Back to Dashboard',
    saveOrder: 'Save order',
    saving: 'Saving…',
    saved: 'Saved ✓',
    saveFailed: 'Failed to save',
    moveUp: 'Move up',
    moveDown: 'Move down',
    // edit
    edit_: 'Edit',
    unsaved: 'Unsaved changes',
    allSaved: 'All changes saved ✓',
    save: 'Save',
    saveClose: 'Save & close',
    deleteProject: 'Delete project',
    deleteProjectTitle: 'Delete this project?',
    deleteProjectText: 'The project will be permanently deleted. This cannot be undone.',
    secVisibility: 'Visibility',
    secTexts: 'Titles & text',
    secImages: 'Images',
    secDetails: 'Details',
    publishedLabel: 'Published (visible on the site)',
    draftLabel: 'Draft (hidden from the site)',
    caseStudyLabel: 'Case study (shows on the Work page)',
    caseStudyOn: 'The page is built in the layout editor from blocks: text, images, numbers, links. Gallery order and carousel settings below do not apply.',
    caseStudyOff: 'Unticked projects appear under Illustration as a gallery (grid or carousel). Set the image order below.',
    openDesign: 'Open the page layout editor (Design) →',
    saveFirstHint: 'Save this form first if you changed anything here, then open the editor.',
    tagsTitle: 'Tags under the title (comma separated)',
    titleLabel: 'Title',
    subtitleLabel: 'Subtitle (optional)',
    awardLabel: 'Award / highlight tag (optional)',
    awardHint: 'The blue tag under the title, and on the project card on the Work page. Leave empty to hide.',
    descriptionLabel: 'Description',
    descriptionHintCase: 'Short summary of the project, used for search engines and link previews. The page text itself is written in the layout editor.',
    descriptionHintGallery: 'Leave an empty line between paragraphs.',
    roleLabel: 'Role (optional)',
    toolsLabel: 'Tools',
    addToolPlaceholder: 'Add a tool…',
    add: 'Add',
    cloudinaryTag: 'Cloudinary tag',
    cloudinaryHintCase: 'Tag images and videos in Cloudinary with this name. They appear in the layout editor, ready to place on the page.',
    cloudinaryHintGallery: 'Tag images AND videos in Cloudinary with this name. Both appear in the gallery automatically.',
    carousel: 'Display as carousel',
    carouselHint: ' — one image at a time with thumbnails (default is a grid gallery)',
    cardImage: 'Card image',
    cardImageTitle: 'Choose the card image',
    cardImageHint: 'Click an image to use it as the project card on the site.',
    noImages: 'No images found for this tag yet.',
    reorderGallery: 'Reorder & choose gallery images',
    cloudinaryError: 'Images could not be loaded from Cloudinary.',
    cloudinaryErrorText: "Your images are safe; this is usually Cloudinary's hourly request limit and clears by itself within the hour. Avoid saving image order or sizes until the images are back.",
    cloudinarySaid: 'Cloudinary said:',
    detailsYear: 'Year',
    detailsAccent: 'Accent color (hex)',
    detailsUrl: 'External URL',
    detailsUrlLabel: 'Button text for the external link (optional; empty = "View live")',
    updateFailed: 'Failed to update project',
    deleteFailed: 'Failed to delete project',
    notFound: 'Project not found',
    newProjectTitle: 'New project',
    createProject: 'Create project',
    creating: 'Creating…',
    created: 'Project created ✓',
    createFailed: 'Failed to create project',
    slugLabel: 'Slug (the page address)',
    slugHint: 'Used in the page address, e.g. shachart.com/en/portfolio/my-project. Lowercase letters, numbers and dashes only. Cannot be changed later.',
    folderLabel: 'Cloudinary folder (optional)',
    folderHint: 'Only needed if you are not using a tag.',
    featuredLabel: 'Featured project',
    videoLabel: 'Video public ID (optional)',
    imageUrlLabel: 'Card image URL (or pick one above)',
    newCaseStudyHint: 'After creating it, open the project and use the page layout editor (Design) to build the page.',
  },
  he: {
    adminTitle: 'ניהול',
    dashboard: 'לוח בקרה',
    viewSite: 'צפייה באתר',
    logout: 'התנתקות',
    loading: 'טוען…',
    loadFailed: 'טעינת הנתונים נכשלה',
    work: 'עבודות',
    illustration: 'איור',
    shop: 'חנות',
    messages: 'הודעות',
    workHint: 'פרויקטים מלאים, מוצגים בעמוד העבודות',
    illustrationHint: 'כל השאר, מוצגים בעמוד האיור',
    newItem: '+ חדש',
    reorder: '⠿ סידור',
    edit: 'עריכה',
    view: 'צפייה ↗',
    published: 'מפורסם',
    draft: 'טיוטה',
    nothingHere: 'אין כאן עדיין כלום.',
    toggleFailed: 'לא הצלחתי לשנות את הנראות. נסו שוב.',
    new: 'חדשה',
    noMessages: 'אין הודעות עדיין.',
    reply: 'מענה',
    markRead: 'סימון כנקראה',
    markUnread: 'סימון כלא נקראה',
    delete: 'מחיקה',
    deleteMessageTitle: 'למחוק את ההודעה?',
    deleteMessageText: 'ההודעה תימחק לצמיתות. אי אפשר לבטל.',
    cancel: 'ביטול',
    messageFailed: 'לא הצלחתי לעדכן את ההודעה. נסו שוב.',
    reorderWork: 'סידור העבודות',
    reorderIllustration: 'סידור האיורים',
    reorderHelpWork: 'גררו פרויקט (או השתמשו בחיצים) כדי לקבוע את סדר ההופעה בעמוד העבודות. אל תשכחו לשמור.',
    reorderHelpIllustration: 'גררו פרויקט (או השתמשו בחיצים) כדי לקבוע את סדר ההופעה בעמוד האיור. אל תשכחו לשמור.',
    backToDashboard: 'חזרה ללוח הבקרה →',
    saveOrder: 'שמירת הסדר',
    saving: 'שומר…',
    saved: 'נשמר ✓',
    saveFailed: 'השמירה נכשלה',
    moveUp: 'הזזה למעלה',
    moveDown: 'הזזה למטה',
    edit_: 'עריכה',
    unsaved: 'יש שינויים שלא נשמרו',
    allSaved: 'כל השינויים נשמרו ✓',
    save: 'שמירה',
    saveClose: 'שמירה וסגירה',
    deleteProject: 'מחיקת הפרויקט',
    deleteProjectTitle: 'למחוק את הפרויקט?',
    deleteProjectText: 'הפרויקט יימחק לצמיתות. אי אפשר לבטל.',
    secVisibility: 'נראות',
    secTexts: 'כותרות וטקסטים',
    secImages: 'תמונות',
    secDetails: 'פרטים',
    publishedLabel: 'מפורסם (גלוי באתר)',
    draftLabel: 'טיוטה (מוסתר מהאתר)',
    caseStudyLabel: 'פרויקט מלא (מוצג בעמוד העבודות)',
    caseStudyOn: 'העמוד נבנה בעורך הפריסה מבלוקים: טקסט, תמונות, מספרים, קישורים. הגדרות סדר הגלריה והקרוסלה למטה לא חלות.',
    caseStudyOff: 'פרויקטים שלא מסומנים מופיעים תחת איור כגלריה (רשת או קרוסלה). קבעו את סדר התמונות למטה.',
    openDesign: 'פתיחת עורך פריסת העמוד (עיצוב) ←',
    saveFirstHint: 'שמרו את הטופס לפני שפותחים את העורך, אם שיניתם כאן משהו.',
    tagsTitle: 'תגיות מתחת לכותרת (מופרדות בפסיק)',
    titleLabel: 'כותרת',
    subtitleLabel: 'כותרת משנה (לא חובה)',
    awardLabel: 'פרס / תגית הדגשה (לא חובה)',
    awardHint: 'התגית הכחולה מתחת לכותרת ובכרטיס הפרויקט בעמוד העבודות. השאירו ריק כדי להסתיר.',
    descriptionLabel: 'תיאור',
    descriptionHintCase: 'סיכום קצר של הפרויקט, משמש למנועי חיפוש ולתצוגה מקדימה של קישורים. טקסט העמוד עצמו נכתב בעורך הפריסה.',
    descriptionHintGallery: 'השאירו שורה ריקה בין פסקאות.',
    roleLabel: 'תפקיד (לא חובה)',
    toolsLabel: 'כלים',
    addToolPlaceholder: 'הוספת כלי…',
    add: 'הוספה',
    cloudinaryTag: 'תגית Cloudinary',
    cloudinaryHintCase: 'תייגו תמונות וסרטונים ב-Cloudinary בשם הזה. הם יופיעו בעורך הפריסה, מוכנים להנחה בעמוד.',
    cloudinaryHintGallery: 'תייגו תמונות וגם סרטונים ב-Cloudinary בשם הזה. שניהם יופיעו בגלריה אוטומטית.',
    carousel: 'הצגה כקרוסלה',
    carouselHint: ' — תמונה אחת בכל פעם עם תמונות ממוזערות (ברירת המחדל היא גלריית רשת)',
    cardImage: 'תמונת כרטיס',
    cardImageTitle: 'בחירת תמונת הכרטיס',
    cardImageHint: 'לחצו על תמונה כדי להשתמש בה ככרטיס הפרויקט באתר.',
    noImages: 'לא נמצאו תמונות לתגית הזו עדיין.',
    reorderGallery: 'סידור ובחירת תמונות הגלריה',
    cloudinaryError: 'לא ניתן היה לטעון תמונות מ-Cloudinary.',
    cloudinaryErrorText: 'התמונות שלכם בטוחות; בדרך כלל זו מגבלת הבקשות השעתית של Cloudinary והיא מתאפסת תוך שעה. הימנעו משמירת סדר או גדלי תמונות עד שהתמונות חוזרות.',
    cloudinarySaid: 'Cloudinary אמרה:',
    detailsYear: 'שנה',
    detailsAccent: 'צבע הדגשה (hex)',
    detailsUrl: 'קישור חיצוני',
    detailsUrlLabel: 'טקסט הכפתור לקישור החיצוני (לא חובה; ריק = "צפייה באתר")',
    updateFailed: 'עדכון הפרויקט נכשל',
    deleteFailed: 'מחיקת הפרויקט נכשלה',
    notFound: 'הפרויקט לא נמצא',
    newProjectTitle: 'פרויקט חדש',
    createProject: 'יצירת פרויקט',
    creating: 'יוצר…',
    created: 'הפרויקט נוצר ✓',
    createFailed: 'יצירת הפרויקט נכשלה',
    slugLabel: 'סלאג (כתובת העמוד)',
    slugHint: 'משמש בכתובת העמוד, למשל shachart.com/en/portfolio/my-project. אותיות לועזיות קטנות, מספרים ומקפים בלבד. אי אפשר לשנות אחר כך.',
    folderLabel: 'תיקיית Cloudinary (לא חובה)',
    folderHint: 'נחוץ רק אם לא משתמשים בתגית.',
    featuredLabel: 'פרויקט מומלץ',
    videoLabel: 'מזהה סרטון (לא חובה)',
    imageUrlLabel: 'קישור לתמונת הכרטיס (או בחרו למעלה)',
    newCaseStudyHint: 'אחרי היצירה, פתחו את הפרויקט והשתמשו בעורך פריסת העמוד (עיצוב) כדי לבנות את העמוד.',
  },
} as const;

export type AdminKey = keyof (typeof dict)['en'];

interface Ctx {
  lang: AdminLang;
  setLang: (l: AdminLang) => void;
  t: (key: AdminKey) => string;
}

const AdminLangContext = createContext<Ctx>({
  lang: 'en',
  setLang: () => {},
  t: (k) => dict.en[k],
});

const STORAGE_KEY = 'admin-lang';

export function AdminLangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AdminLang>('en');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'he') setLangState(saved);
    } catch {
      /* storage may be unavailable; stay on English */
    }
  }, []);

  const setLang = useCallback((l: AdminLang) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const t = useCallback((key: AdminKey) => dict[lang][key] ?? dict.en[key], [lang]);

  return <AdminLangContext.Provider value={{ lang, setLang, t }}>{children}</AdminLangContext.Provider>;
}

export const useAdminLang = () => useContext(AdminLangContext);
