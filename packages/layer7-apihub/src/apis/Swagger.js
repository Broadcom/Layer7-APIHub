// Copyright © 2025 Broadcom Inc. and its subsidiaries. All Rights Reserved.
import React from 'react';
import { useTranslate, useGetOne } from 'react-admin';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import SwaggerUI from 'swagger-ui-react';

import 'swagger-ui-react/swagger-ui.css';
import { makeStyles } from 'tss-react/mui';

const PORTAL_AUTH_API_KEY = 'portal_api_key';
const AUTH_TYPE_API_KEY = 'APIKEY';
const AUTH_TYPE_OAUTH2 = 'OAUTH2';
const DUMMY_KEYSECRET = '********';

const initializeSwaggerUIAuth = ({ api, apiKey, system }) => {
    const { authenticationType } = api || {};
    const { apiKey: apiKeyValue, keySecret } = apiKey || {};

    switch (authenticationType) {
        case AUTH_TYPE_OAUTH2:
            if (keySecret !== DUMMY_KEYSECRET) {
                system.initOAuth({
                    clientId: apiKeyValue,
                    clientSecret: keySecret,
                });
            } else {
                system.initOAuth({
                    clientId: apiKeyValue,
                    clientSecret: '',
                });
            }
            break;
        case AUTH_TYPE_API_KEY:
            system.preauthorizeApiKey(PORTAL_AUTH_API_KEY, apiKeyValue);
            break;
        default:
            break;
    }
};

export const Swagger = ({ apiKeyDetails, id, api }) => {
    const translate = useTranslate();
    const { classes } = useStyles();

    const { data, isLoading, error } = useGetOne('specs', { id });

    if (isLoading) {
        return <LinearProgress />;
    }

    if (!data || error) {
        return (
            <Typography variant="body2" color="error">
                {translate('ra.page.error')}
            </Typography>
        );
    }

    return (
        <div className={classes.swagger}>
            <SwaggerUI
                key={apiKeyDetails?.apiKey}
                onComplete={system => {
                    initializeSwaggerUIAuth({
                        api,
                        apiKey: apiKeyDetails,
                        system,
                    });
                }}
                spec={data}
            />
        </div>
    );
};

const useStyles = makeStyles({ name: 'Layer7Swagger' })(theme => ({
    swagger: {
        backgroundColor: theme.palette.common.white,
        paddingTop: theme.spacing(1),
        paddingBottom: theme.spacing(1),
        marginTop: theme.spacing(1),
        borderRadius: theme.shape.borderRadius,
    },
}));
