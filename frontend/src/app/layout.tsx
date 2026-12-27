import type { Metadata } from 'next';
import './globals.css';
import './stitch.css';
const title = 'SmartDine AI | Restaurant Management System';
const description = 'Orders, kitchen board, billing, stock, guest reviews and demand forecasts in one restaurant management system, with an AI assistant for the manager.';
export const metadata: Metadata = {title,description,applicationName:'SmartDine AI',authors:[{name:'Massna Ijaz',url:'https://massna-ijaz-portfolio.vercel.app'}],openGraph:{type:'website',siteName:'SmartDine AI',title,description}};
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="en"><body>{children}</body></html>;}
