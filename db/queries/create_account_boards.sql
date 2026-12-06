INSERT INTO Board (ownerID, term)
SELECT ?, boardTerms.term
FROM (
    SELECT 'daily' AS term
    UNION ALL SELECT 'weekly'
    UNION ALL SELECT 'monthly'
    UNION ALL SELECT 'long_term'
) AS boardTerms;
