import '../styles/store-components.css';
import '../styles/store.css';
import { StorePage } from '../features/store/StorePage';
import { mountApp } from './mountApp';
import { storeServices } from './storeServices';

mountApp(<StorePage services={storeServices} />);
