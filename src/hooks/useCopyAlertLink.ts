import { useCallback } from 'react';
import { generatePath } from 'react-router-dom';

import useAlert from '#hooks/useAlert';
import routes from '#routes';

function useCopyAlertLink(alertId: string) {
    const alert = useAlert();

    return useCallback(async () => {
        const url = generatePath(routes.alertDetails.absolutePath, { alertId });
        try {
            await navigator.clipboard.writeText(`${window.location.origin}${url}`);
        } catch {
            alert.show('Could not copy alert link', { variant: 'danger' });
            return;
        }
        alert.show('Link copied to clipboard');
    }, [alertId, alert]);
}

export default useCopyAlertLink;
