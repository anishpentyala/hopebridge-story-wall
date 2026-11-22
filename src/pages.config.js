/**
 * pages.config.js - Page routing configuration for the standalone Story Wall.
 */
import { lazy } from 'react';
import StoryProject from './pages/StoryProject';
import __Layout from './Layout.jsx';

const StoryProjectRecap = lazy(() => import('./pages/StoryProjectRecap'));

export const PAGES = {
    "StoryProject": StoryProject,
    "StoryProjectRecap": StoryProjectRecap,
}

export const pagesConfig = {
    mainPage: "StoryProject",
    Pages: PAGES,
    Layout: __Layout,
};
