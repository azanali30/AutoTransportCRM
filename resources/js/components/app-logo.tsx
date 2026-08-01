import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md"
                style={{ background: 'rgba(0,174,239,0.15)', border: '1px solid rgba(0,174,239,0.3)' }}>
                <AppLogoIcon className="size-5" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm leading-none">
                <span className="truncate font-extrabold tracking-tight">
                    <span style={{ color: 'inherit' }}>NEX</span>
                    <span style={{ color: '#00AEEF' }}>ROUTE</span>
                </span>
                <span className="truncate text-[9px] tracking-widest opacity-50 font-medium">
                    TRANSPORTATION
                </span>
            </div>
        </>
    );
}
